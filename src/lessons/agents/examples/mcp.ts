const VERSION = '2026-07-28'

/** One MCP request over HTTP. There is no session: each request describes itself. */
export function mcpRequest(id: number, method: string, params: Record<string, unknown> = {}) {
  return {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'MCP-Protocol-Version': VERSION,
      // Copied from the body, so a gateway can route without parsing it.
      'Mcp-Method': method,
      ...(typeof params.name === 'string' && { 'Mcp-Name': params.name }),
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id,
      method,
      params: {
        ...params,
        _meta: {
          'io.modelcontextprotocol/protocolVersion': VERSION,
          'io.modelcontextprotocol/clientInfo': { name: 'my-agent', version: '1.0.0' },
          'io.modelcontextprotocol/clientCapabilities': {},
        },
      },
    }),
  }
}

// const tools = await fetch(url, mcpRequest(1, 'tools/list'))
// const order = await fetch(url, mcpRequest(2, 'tools/call', {
//   name: 'get_order',
//   arguments: { order_id: '1042' },
// }))
