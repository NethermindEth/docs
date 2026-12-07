---
title: JSON-RPC handler
description: Add a custom JSON-RPC namespace and method to Nethermind 2.3.0 from a plugin, register it with Autofac and enable it.
sidebar_position: 0
---

This sample adds a JSON-RPC method, `demo_divide`, to Nethermind through a plugin. It continues the `Demo` plugin from [Plugins](../plugins.md). Every code block is a file from the sample project, which was compiled against Nethermind 2.3.0.

## Declare the module interface

A JSON-RPC module is an interface that derives from [`IRpcModule`][irpcmodule], plus a class that implements it. The [`RpcModule`][rpcmoduleattr] attribute names the namespace. Each interface method becomes a JSON-RPC method with the same name, and its parameters become the method parameters.

```csharp title="IDemoRpcModule.cs"
using Nethermind.JsonRpc;
using Nethermind.JsonRpc.Modules;

namespace DemoPlugin;

[RpcModule("Demo")]
public interface IDemoRpcModule : IRpcModule
{
    [JsonRpcMethod(Description = "Divides x by y.", IsImplemented = true)]
    ResultWrapper<string> demo_divide(int x, int y);
}
```

The namespace here is `Demo`. Every method returns [`ResultWrapper<T>`][resultwrapper], where `T` is the type of the `result` field.

## Implement the module

```csharp title="DemoRpcModule.cs"
using System.Globalization;
using Nethermind.JsonRpc;

namespace DemoPlugin;

public class DemoRpcModule : IDemoRpcModule
{
    public ResultWrapper<string> demo_divide(int x, int y)
    {
        if (y == 0)
            return ResultWrapper<string>.Fail("Divisor cannot be zero");

        double result = (double)x / y;

        return ResultWrapper<string>.Success(result.ToString(CultureInfo.InvariantCulture));
    }
}
```

`ResultWrapper<T>.Success(data)` returns a result. `ResultWrapper<T>.Fail(message)` returns a JSON-RPC error with code `-32603`. Other `Fail` overloads take an explicit error code.

## Register the module

The plugin's Autofac module registers the JSON-RPC module. This is the same `DemoPlugin.cs` as in the plugins guide:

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

`RegisterSingletonJsonRpcModule<IDemoRpcModule, DemoRpcModule>()` registers `DemoRpcModule` as a singleton and exposes the `IDemoRpcModule` methods through it. The older `InitRpcModules()` hook and `RpcModuleProvider.RegisterSingle` registration no longer exist at 2.3.0. For modules that are not thread-safe, `RegisterBoundedJsonRpcModule<T, TFactory>(maxCount, timeout)` serves requests from a bounded pool of instances created by a factory.

## Enable the namespace

Build the project, copy `DemoPlugin.dll` into the `plugins` directory, and start Nethermind with the plugin on. A namespace that is not in the enabled list returns an error even when the method exists:

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","id":0,"method":"demo_divide","params":[32,2]}'
```

```json
{
  "jsonrpc": "2.0",
  "error": {
    "code": -32601,
    "message": "The method 'demo_divide' is found but the namespace 'Demo' is disabled for http://127.0.0.1:8545. Consider adding the namespace 'Demo' to JsonRpc.AdditionalRpcUrls for an additional URL, or to JsonRpc.EnabledModules for the default URL."
  },
  "id": 0
}
```

Add `Demo` to [`JsonRpc.EnabledModules`](../../../fundamentals/configuration.md#jsonrpc-enabledmodules). The value replaces the whole list, so include the namespaces you still need. The example below keeps the 2.3.0 default list and adds `Demo`. Names are matched case-insensitively.

```bash
nethermind \
  -c hoodi \
  --data-dir /path/to/data \
  --Demo.Enabled true \
  --JsonRpc.EnabledModules "Eth,Subscribe,Trace,TxPool,Web3,Proof,Net,Parity,Health,Rpc,Demo"
```

To expose the namespace on a separate endpoint instead, add it to that endpoint's module list in [`JsonRpc.AdditionalRpcUrls`](../../../fundamentals/configuration.md#jsonrpc-additionalrpcurls).

## Call the method

Send the same request again. `demo_divide` with `[32, 2]` returns the quotient as a string:

```json
{ "jsonrpc": "2.0", "result": "16", "id": 0 }
```

With a divisor of `0`, the method returns an error with code `-32603` and the message `Divisor cannot be zero`.

[irpcmodule]: https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.JsonRpc/Modules/IRpcModule.cs
[resultwrapper]: https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.JsonRpc/ResultWrapper.cs
[rpcmoduleattr]: https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.JsonRpc/Modules/RpcModuleAttribute.cs

_Last verified: Nethermind 2.3.0_

<!-- facts: PLG-0025, CFG-0211, CLI-0403, CLI-0390, CLI-0001, OPS-0036, OPS-0037, OPS-0136, NEW-W1DevMonitoring-0006, NEW-W1DevMonitoring-0008, NEW-W1DevMonitoring-0009, NEW-W1DevMonitoring-0010, NEW-W1DevMonitoring-0011, NEW-W1DevMonitoring-0038, NEW-W1DevMonitoring-0044, exec:plugin-sample/build.log -->
