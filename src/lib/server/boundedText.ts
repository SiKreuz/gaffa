type Reader = ReadableStreamDefaultReader<Uint8Array<ArrayBuffer>>;

async function abandon(reader: Reader): Promise<void> {
  try {
    await reader.cancel();
  } catch {
    // A connection that broke off has nothing left to cancel.
  }
}

async function* chunksOf(body: ReadableStream<Uint8Array<ArrayBuffer>>) {
  const reader = body.getReader();
  try {
    let part = await reader.read();
    while (!part.done) {
      yield part.value;
      // oxlint-disable-next-line eslint/no-await-in-loop -- a stream is read one chunk after the other
      part = await reader.read();
    }
  } finally {
    // oxlint-disable-next-line typescript/no-floating-promises -- behind a TLS proxy Bun settles it only once the client stops sending
    abandon(reader);
  }
}

export async function boundedText(request: Request, maxBytes: number): Promise<string | undefined> {
  if (request.body === null) {
    return "";
  }
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  for await (const chunk of chunksOf(request.body)) {
    size += chunk.byteLength;
    if (size > maxBytes) {
      return undefined;
    }
    text += decoder.decode(chunk, { stream: true });
  }
  return text + decoder.decode();
}
