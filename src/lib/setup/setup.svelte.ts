// The Setup choices, shared by Setup, Live and Replay.
import { loadLine, saveLine, type LineId } from './line'

export const setup = $state<{ line: LineId | null }>({ line: loadLine() })

export function pickLine(id: LineId) {
  setup.line = id
  saveLine(id)
}
