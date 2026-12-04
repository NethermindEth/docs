---
title: Plugins
description: Write a Nethermind 2.3.0 plugin with INethermindPlugin, an Autofac module and an initialization step, then build and load it.
sidebar_position: 1
---

A Nethermind plugin is a .NET assembly with a class that implements [`INethermindPlugin`][inethermindplugin]. Many built-in features ship as plugins. Some are compiled into the runner; others are DLLs in the `plugins` directory next to the executable. Nethermind discovers your plugin in that directory at startup.

This guide builds a small plugin named `Demo`. It adds a configuration option, logs a message during startup, and serves a JSON-RPC method. The [JSON-RPC handler](./samples/json-rpc-handler.md) sample explains the JSON-RPC part. Every code block below is a file from a project that was compiled against Nethermind 2.3.0.

## Prerequisites

- .NET SDK 11.0.100 or a later feature band. Nethermind 2.3.0 targets `net11.0`, and your plugin must target the same framework.
- A Nethermind 2.3.0 installation to load the plugin into. See [Installing Nethermind](../../get-started/installing-nethermind.md).

## Create the project

Create a class library:

```bash
dotnet new classlib -n DemoPlugin -o DemoPlugin
cd DemoPlugin
rm Class1.cs
```

Replace the generated project file with the following:

```xml title="DemoPlugin.csproj"
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFramework>net11.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Autofac" Version="9.3.4" />
    <PackageReference Include="Nethermind.ReferenceAssemblies" Version="2.3.0" />
  </ItemGroup>

</Project>
```

The project references two packages:

- [`Nethermind.ReferenceAssemblies`](https://www.nuget.org/packages/Nethermind.ReferenceAssemblies/2.3.0) contains reference assemblies for the Nethermind API. They are enough to compile against, not to run. The package is versioned with the client. Use the version that matches the node you load the plugin into.
- [`Autofac`](https://www.nuget.org/packages/Autofac) provides the dependency injection types that plugins use. `Nethermind.ReferenceAssemblies` declares no package dependencies, so reference Autofac yourself. Use the version the client pins: 9.3.4 for 2.3.0.

## Add a configuration

Plugins use the same configuration system as the client. A configuration is an interface that derives from `IConfig`, plus a class that implements it:

```csharp title="IDemoConfig.cs"
using Nethermind.Config;

namespace DemoPlugin;

public interface IDemoConfig : IConfig
{
    [ConfigItem(Description = "Whether to enable the Demo plugin.", DefaultValue = "false")]
    bool Enabled { get; set; }
}
```

```csharp title="DemoConfig.cs"
namespace DemoPlugin;

public class DemoConfig : IDemoConfig
{
    public bool Enabled { get; set; }
}
```

The category name comes from the interface name, without the leading `I` and the trailing `Config`. `IDemoConfig.Enabled` therefore becomes:

| Source                  | Name                                           |
| ----------------------- | ---------------------------------------------- |
| Command line            | `--Demo.Enabled true` or `--demo-enabled true` |
| Environment variable    | `NETHERMIND_DEMOCONFIG_ENABLED=true`           |
| JSON configuration file | `{ "Demo": { "Enabled": true } }`              |

The `ConfigItem` description appears in `nethermind --help`.

## Write the plugin class

```csharp title="DemoPlugin.cs"
using Autofac;
using Autofac.Core;
using Nethermind.Api.Extensions;
using Nethermind.Api.Steps;
using Nethermind.JsonRpc.Modules;

namespace DemoPlugin;

public class DemoPlugin(IDemoConfig demoConfig) : INethermindPlugin
{
    public string Name => "Demo";
    public string Description => "A sample plugin for demo";
    public string Author => "Anonymous";
    public bool Enabled => demoConfig.Enabled;

    public IModule Module => new DemoModule();
}

public class DemoModule : Module
{
    protected override void Load(ContainerBuilder builder)
    {
        builder.AddStep(typeof(DemoStep));
        builder.RegisterSingletonJsonRpcModule<IDemoRpcModule, DemoRpcModule>();
    }
}
```

Nethermind creates the plugin through dependency injection. A plugin constructor can take `IConfigProvider`, the `ChainSpec`, and any configuration interface, such as `IDemoConfig` here. Nethermind activates only plugins whose `Enabled` property returns `true`, so this plugin stays off until you set `Demo.Enabled`.

`INethermindPlugin` has these members at 2.3.0:

| Member                                               | Default         | Purpose                                                                          |
| ---------------------------------------------------- | --------------- | -------------------------------------------------------------------------------- |
| `string Name { get; }`                               | none (required) | Name shown in the startup log.                                                   |
| `string Description { get; }`                        | none (required) | Short description.                                                               |
| `string Author { get; }`                             | none (required) | Author shown in the startup log.                                                 |
| `bool Enabled { get; }`                              | none (required) | Whether the plugin is activated.                                                 |
| `bool MustInitialize`                                | `false`         | Declared by the interface. The 2.3.0 client does not read it.                    |
| `IModule? Module`                                    | `null`          | Autofac module that registers the plugin's services, steps and JSON-RPC modules. |
| `void InitTxTypesAndRlpDecoders(INethermindApi api)` | empty           | Registers custom transaction types and RLP decoders.                             |

Use `Module` to register services and initialization steps. The separate `InitTxTypesAndRlpDecoders` hook remains available for custom transaction types and RLP decoders; Nethermind calls it for each activated plugin. The `Init`, `InitNetworkProtocol` and `InitRpcModules` methods from older releases no longer exist. In the module, `AddStep` registers an initialization step, and `RegisterSingletonJsonRpcModule<IDemoRpcModule, DemoRpcModule>()` registers `DemoRpcModule` as a singleton that serves the `IDemoRpcModule` JSON-RPC methods.

## Add an initialization step {#steps}

A step is a unit of startup work. It implements [`IStep`](https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.Api/Steps/IStep.cs) and its constructor dependencies come from the container:

```csharp title="DemoStep.cs"
using Nethermind.Api.Steps;
using Nethermind.Logging;

namespace DemoPlugin;

public class DemoStep(ILogManager logManager) : IStep
{
    public Task Execute(CancellationToken cancellationToken)
    {
        ILogger logger = logManager.GetClassLogger<DemoStep>();
        if (logger.IsInfo) logger.Info("Hello, world!");

        return Task.CompletedTask;
    }
}
```

`IStep` requires `Task Execute(CancellationToken cancellationToken)`. Its `MustInitialize` property defaults to `true`: if the step throws, startup fails. A step whose `MustInitialize` property returns `false` normally logs a warning on failure instead of failing startup. An explicitly selected target step still fails the run. To run a step after other steps, put [`[RunnerStepDependencies(typeof(OtherStep))]`](https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.Api/Steps/RunnerStepDependenciesAttribute.cs) on the class.

The remaining two files, `IDemoRpcModule.cs` and `DemoRpcModule.cs`, are explained in the [JSON-RPC handler](./samples/json-rpc-handler.md) sample. Add them before you build.

## Build and load the plugin

Build the project:

```bash
dotnet build
```

The build writes `bin/Debug/net11.0/DemoPlugin.dll`. Copy it into the `plugins` directory of your Nethermind installation, then start the node with the plugin enabled:

```bash
nethermind \
  -c hoodi \
  --data-dir /path/to/data \
  --Demo.Enabled true
```

At startup, Nethermind loads every `*.dll` in the plugins directory and picks up exported, non-interface types that implement `INethermindPlugin`. It logs each assembly and plugin type it finds, then each plugin as `<Name> by <Author>` with `Enabled` or `Disabled`. With `Demo.Enabled` set, the `Demo by Anonymous` line says `Enabled` and the step logs `Hello, world!`.

:::note
The plugins directory defaults to `plugins` next to the executable. [`--plugins-dir`](../../fundamentals/command-line.md#runner-options) points Nethermind at another directory instead. Nethermind then no longer reads the original `plugins` directory, so copy the bundled plugin DLLs there as well.
:::

## Plugin order and consensus plugins

[`Plugin.PluginOrder`](../../fundamentals/configuration.md) sets the order in which Nethermind sorts plugin types before it creates them. Each entry is matched case-insensitively against the plugin's class name with the `Plugin` suffix: the entry `Demo` matches the class `DemoPlugin`. Listed plugins come first, in list order. The rest follow in alphabetical order of class name. The default list is `HealthChecks, Clique, Aura, Ethash, Optimism, Shutter, Taiko, AuRaMerge, Merge, Flashbots, MEV, Hive`.

[`IConsensusPlugin`](https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.Api/Extensions/IConsensusPlugin.cs) extends `INethermindPlugin` for consensus engines. Only one consensus plugin can be enabled at a time. `IConsensusWrapperPlugin` no longer exists.

## Debugging

To debug only your plugin, start Nethermind with the plugin in its `plugins` directory and attach your IDE's debugger to the running process:

- [Attach to a running process with Visual Studio](https://learn.microsoft.com/en-us/visualstudio/debugger/attach-to-running-processes-with-the-visual-studio-debugger)
- [Attach to a process with JetBrains Rider](https://www.jetbrains.com/help/rider/attach-to-process.html)

To step through Nethermind code as well, build the client from the release tag (see [Building from source](../building-from-source.md)):

```bash
git clone -b 2.3.0 --depth 1 --recursive https://github.com/NethermindEth/nethermind.git
```

Open `src/Nethermind/Nethermind.slnx`, set `Nethermind.Runner` as the startup project, copy `DemoPlugin.dll` into the `plugins` directory of the runner's build output, and start the debugger with `--Demo.Enabled true` in the launch arguments.

## Samples

- [JSON-RPC handler](./samples/json-rpc-handler.md)
- In-tree plugins at 2.3.0 are working examples. [`HealthChecksPlugin.cs`](https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.HealthChecks/HealthChecksPlugin.cs) registers services, a JSON-RPC module and two steps in one module.

[inethermindplugin]: https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.Api/Extensions/INethermindPlugin.cs

_Last verified: Nethermind 2.3.0_

<!-- facts: OPS-0001, OPS-0002, PLG-0001, PLG-0002, PLG-0003, PLG-0006, PLG-0009, PLG-0010, PLG-0014, PLG-0017, PLG-0018, PLG-0019, PLG-0025, PLG-0026, PLG-0027, CLI-0593, CLI-0818, CLI-0001, OPS-0136, CFG-0523, NEW-W1DevMonitoring-0001, NEW-W1DevMonitoring-0002, NEW-W1DevMonitoring-0003, NEW-W1DevMonitoring-0004, NEW-W1DevMonitoring-0005, NEW-W1DevMonitoring-0006, NEW-W1DevMonitoring-0007, NEW-W1DevMonitoring-0012, NEW-W1DevMonitoring-0013, NEW-W1DevMonitoring-0039, NEW-W1DevMonitoring-0040, NEW-W1DevMonitoring-0041, NEW-W1DevMonitoring-0042, NEW-W1DevMonitoring-0043, NEW-W1DevMonitoring-0052, exec:plugin-sample/build.log -->
