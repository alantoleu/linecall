// Encoded H.264 chunks → MP4 file, with Mediabunny (MPL-2.0).
import { BufferTarget, EncodedPacket, EncodedVideoPacketSource, Mp4OutputFormat, Output } from 'mediabunny'

export interface StoredChunk {
  type: 'key' | 'delta'
  /** Microseconds */
  timestamp: number
  /** Microseconds */
  duration: number
  byteLength: number
  data: Uint8Array
}

/** Builds an MP4 from chunks that start with a keyframe. Timestamps are shifted so the clip starts at 0. */
export async function muxToMp4(
  chunks: StoredChunk[],
  decoderConfig: VideoDecoderConfig,
  fps: number,
  rotation: 0 | 90 | 180 | 270 = 0,
): Promise<ArrayBuffer> {
  if (!chunks.length || chunks[0].type !== 'key') throw new Error('Clip must start with a keyframe')

  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
    target: new BufferTarget(),
  })
  const source = new EncodedVideoPacketSource('avc')
  // Rotation is stored as metadata: players turn the video upright, the pixels stay as the camera gave them.
  output.addVideoTrack(source, { frameRate: fps, rotation })
  await output.start()

  const t0 = chunks[0].timestamp
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i]
    const packet = new EncodedPacket(c.data, c.type, (c.timestamp - t0) / 1e6, c.duration / 1e6)
    await source.add(packet, i === 0 ? { decoderConfig } : undefined)
  }
  source.close()
  await output.finalize()

  const buffer = output.target.buffer
  if (!buffer) throw new Error('MP4 was not created')
  return buffer
}
