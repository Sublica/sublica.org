import en from '../src/locales/en.js'
import { createHash, generateKeyPairSync } from 'node:crypto'
import { canonicalEncode, ledgerHeadSigningPayload, signLedgerHead } from 'pactium'

// Static teaching example. Only the verification key and signed public data leave the build.
export function makeProof(text = en.notice) {
  const rootHash = createHash('sha256').update(text).digest('hex')
  const head = { ledgerId: 'ferry', size: 1, rootHash }
  const { privateKey, publicKey } = generateKeyPairSync('ed25519')
  const { signature } = signLedgerHead(head, { signerId: 'pier', privateKey })
  const payload = Buffer.from(canonicalEncode(ledgerHeadSigningPayload(head)))
  const offset = payload.indexOf(Buffer.from(rootHash))
  if (offset < 0) throw new Error('Missing root field')
  return {
    text,
    signature,
    offset,
    bytes: payload.toString('base64'),
    verificationKey: publicKey.export({ format: 'der', type: 'spki' }).toString('base64'),
  }
}
