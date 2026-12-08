import crypto from 'node:crypto';
import net from 'node:net';
import zlib from 'node:zlib';

export const TG_DC_IPS: Record<number, string> = {
  1: '149.154.175.53',
  2: '149.154.167.51',
  3: '149.154.175.100',
  4: '149.154.167.91',
  5: '91.108.56.130',
};

export interface ParsedTgHexSession {
  dcId: number;
  ip: string;
  port: number;
  authKeyHex: string;
}

export function buildTelethonStringSession(dcIdRaw: unknown, authKeyRaw: unknown): string {
  const dc = Number(dcIdRaw);
  const ip = TG_DC_IPS[dc];
  if (!ip) return '';
  const cleanHex = String(authKeyRaw || '').replace(/[^0-9a-fA-F]/g, '');
  if (cleanHex.length !== 512) return '';
  const ipParts = ip.split('.').map((n) => Number(n));
  if (ipParts.length !== 4 || ipParts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return '';

  const buf = Buffer.alloc(1 + 4 + 2 + 256);
  buf.writeUInt8(dc, 0);
  buf.writeUInt8(ipParts[0], 1);
  buf.writeUInt8(ipParts[1], 2);
  buf.writeUInt8(ipParts[2], 3);
  buf.writeUInt8(ipParts[3], 4);
  buf.writeUInt16BE(443, 5);
  Buffer.from(cleanHex, 'hex').copy(buf, 7);

  const b64Url = buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_');
  return `1${b64Url}`;
}

export function parseTelethonStringSession(sessionStr: string): ParsedTgHexSession | null {
  const clean = String(sessionStr || '').trim();
  if (!clean.startsWith('1') || clean.length < 300) return null;
  try {
    const b64 = clean.slice(1).replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const buf = Buffer.from(b64 + pad, 'base64');
    if (buf.length !== 263 && buf.length !== 275) return null;

    const dcId = buf.readUInt8(0);
    if (!TG_DC_IPS[dcId]) return null;

    if (buf.length === 263) {
      const ip = `${buf[1]}.${buf[2]}.${buf[3]}.${buf[4]}`;
      const port = buf.readUInt16BE(5);
      const authKeyHex = buf.subarray(7, 263).toString('hex');
      if (authKeyHex.length !== 512) return null;
      return {
        dcId,
        ip: net.isIPv4(ip) ? ip : TG_DC_IPS[dcId],
        port: port > 0 && port <= 65535 ? port : 443,
        authKeyHex,
      };
    }

    // IPv6 session -> use IPv4 DC endpoint for universal TCP routing
    const port = buf.readUInt16BE(17);
    const authKeyHex = buf.subarray(19, 275).toString('hex');
    if (authKeyHex.length !== 512) return null;
    return {
      dcId,
      ip: TG_DC_IPS[dcId],
      port: port > 0 && port <= 65535 ? port : 443,
      authKeyHex,
    };
  } catch {
    return null;
  }
}

export function resolveTgHexSession(params: {
  dcIdRaw?: unknown;
  authKeyRaw?: unknown;
  stringSessionRaw?: unknown;
}): ParsedTgHexSession | null {
  const cleanHex = String(params.authKeyRaw || '').replace(/[^0-9a-fA-F]/g, '').toLowerCase();
  const numericDc = Number(String(params.dcIdRaw || '').replace(/[^0-9]/g, ''));

  if (cleanHex.length === 512 && Number.isInteger(numericDc) && TG_DC_IPS[numericDc]) {
    return {
      dcId: numericDc,
      ip: TG_DC_IPS[numericDc],
      port: 443,
      authKeyHex: cleanHex,
    };
  }

  const fromSession = parseTelethonStringSession(String(params.stringSessionRaw || ''));
  if (fromSession) return fromSession;

  return null;
}

// ============================================================
// MTPROTO 2.0 AES-256-IGE + TL AUTH.LOGOUT ENGINE (PURE NODE)
// ============================================================

function sha1(buf: Buffer): Buffer {
  return crypto.createHash('sha1').update(buf).digest();
}

function sha256(buf: Buffer): Buffer {
  return crypto.createHash('sha256').update(buf).digest();
}

function xorBlock16(a: Buffer, b: Buffer): Buffer {
  const out = Buffer.allocUnsafe(16);
  for (let i = 0; i < 16; i += 1) {
    out[i] = a[i] ^ b[i];
  }
  return out;
}

function aes256IgeEncrypt(plaintext: Buffer, key: Buffer, iv: Buffer): Buffer {
  const out = Buffer.allocUnsafe(plaintext.length);
  let iv1 = iv.subarray(0, 16);
  let iv2 = iv.subarray(16, 32);

  for (let offset = 0; offset < plaintext.length; offset += 16) {
    const block = plaintext.subarray(offset, offset + 16);
    const cipher = crypto.createCipheriv('aes-256-ecb', key, null);
    cipher.setAutoPadding(false);
    const encrypted = cipher.update(xorBlock16(block, iv1));
    cipher.final();
    const outBlock = xorBlock16(encrypted, iv2);
    outBlock.copy(out, offset);
    iv1 = outBlock;
    iv2 = block;
  }
  return out;
}

function aes256IgeDecrypt(ciphertext: Buffer, key: Buffer, iv: Buffer): Buffer {
  const out = Buffer.allocUnsafe(ciphertext.length);
  let iv1 = iv.subarray(0, 16);
  let iv2 = iv.subarray(16, 32);

  for (let offset = 0; offset < ciphertext.length; offset += 16) {
    const block = ciphertext.subarray(offset, offset + 16);
    const decipher = crypto.createDecipheriv('aes-256-ecb', key, null);
    decipher.setAutoPadding(false);
    const decrypted = decipher.update(xorBlock16(block, iv2));
    decipher.final();
    const outBlock = xorBlock16(decrypted, iv1);
    outBlock.copy(out, offset);
    iv1 = block;
    iv2 = outBlock;
  }
  return out;
}

function deriveMtprotoKeys(authKey: Buffer, msgKey: Buffer, x: 0 | 8): { aesKey: Buffer; aesIv: Buffer } {
  const sha256A = sha256(Buffer.concat([msgKey, authKey.subarray(x, x + 36)]));
  const sha256B = sha256(Buffer.concat([authKey.subarray(40 + x, 40 + x + 36), msgKey]));
  const aesKey = Buffer.concat([sha256A.subarray(0, 8), sha256B.subarray(8, 24), sha256A.subarray(24, 32)]);
  const aesIv = Buffer.concat([sha256B.subarray(0, 8), sha256A.subarray(8, 24), sha256B.subarray(24, 32)]);
  return { aesKey, aesIv };
}

function tlInt32(value: number): Buffer {
  const b = Buffer.allocUnsafe(4);
  b.writeUInt32LE(value >>> 0, 0);
  return b;
}

function tlString(str: string): Buffer {
  const raw = Buffer.from(str, 'utf8');
  if (raw.length < 254) {
    const total = 1 + raw.length;
    const pad = (4 - (total % 4)) % 4;
    const out = Buffer.alloc(total + pad);
    out[0] = raw.length;
    raw.copy(out, 1);
    return out;
  }
  const total = 4 + raw.length;
  const pad = (4 - (total % 4)) % 4;
  const out = Buffer.alloc(total + pad);
  out[0] = 254;
  out[1] = raw.length & 0xff;
  out[2] = (raw.length >> 8) & 0xff;
  out[3] = (raw.length >> 16) & 0xff;
  raw.copy(out, 4);
  return out;
}

function readTlBytes(buf: Buffer, offset: number): { data: Buffer; nextOffset: number } {
  if (offset >= buf.length) throw new Error('Unexpected end of TL payload');
  const first = buf[offset];
  let len = 0;
  let start = 0;
  if (first < 254) {
    len = first;
    start = offset + 1;
  } else {
    if (offset + 4 > buf.length) throw new Error('Truncated TL length');
    len = buf[offset + 1] | (buf[offset + 2] << 8) | (buf[offset + 3] << 16);
    start = offset + 4;
  }
  const end = start + len;
  if (end > buf.length) throw new Error('Truncated TL bytes');
  const totalConsumed = (start - offset) + len;
  const pad = (4 - (totalConsumed % 4)) % 4;
  return {
    data: buf.subarray(start, end),
    nextOffset: end + pad,
  };
}

export interface TgApiCredentials {
  apiId: number;
  apiHash: string;
}

export function getTgApiCredentials(overrides?: Partial<TgApiCredentials>): TgApiCredentials {
  const rawApiId =
    overrides?.apiId ??
    Number(process.env.TG_API_ID || process.env.TELEGRAM_API_ID || '');
  const apiId = Number.isInteger(rawApiId) && rawApiId > 0 ? rawApiId : 2040;
  const rawApiHash = String(
    overrides?.apiHash ??
      process.env.TG_API_HASH ??
      process.env.TELEGRAM_API_HASH ??
      '',
  ).trim();
  const apiHash = /^[a-fA-F0-9]{32}$/.test(rawApiHash) ? rawApiHash.toLowerCase() : '';
  return { apiId, apiHash };
}

function buildAuthLogOutPayload(withInitConnection: boolean, credentials?: Partial<TgApiCredentials>): Buffer {
  // auth.logOut#3e72ba19
  const authLogOut = tlInt32(0x3e72ba19);
  if (!withInitConnection) return authLogOut;

  const { apiId } = getTgApiCredentials(credentials);
  const layer = 189;

  // invokeWithLayer#da9b0d0d + initConnection#c1cd5ea9
  return Buffer.concat([
    tlInt32(0xda9b0d0d),
    tlInt32(layer),
    tlInt32(0xc1cd5ea9),
    tlInt32(0), // flags
    tlInt32(apiId),
    tlString('Desktop'),
    tlString('Linux'),
    tlString('1.0.0'),
    tlString('en'),
    tlString(''),
    tlString('en'),
    authLogOut,
  ]);
}

function frameAbridgedPacket(packet: Buffer): Buffer {
  const words = packet.length / 4;
  if (words < 0x7f) {
    return Buffer.concat([Buffer.from([words]), packet]);
  }
  return Buffer.concat([
    Buffer.from([0x7f, words & 0xff, (words >> 8) & 0xff, (words >> 16) & 0xff]),
    packet,
  ]);
}

class SocketReader {
  private buf: Buffer = Buffer.alloc(0);
  private waiters: Array<{ resolve: () => void; reject: (e: Error) => void }> = [];
  private ended = false;
  private err: Error | null = null;

  constructor(socket: net.Socket) {
    socket.on('data', (chunk: Buffer) => {
      this.buf = this.buf.length ? Buffer.concat([this.buf, chunk]) : chunk;
      this.flush();
    });
    socket.on('error', (err) => {
      this.err = err;
      this.flush();
    });
    socket.on('close', () => {
      this.ended = true;
      this.flush();
    });
  }

  private flush(): void {
    const pending = this.waiters.splice(0, this.waiters.length);
    for (const w of pending) {
      if (this.err) w.reject(this.err);
      else w.resolve();
    }
  }

  async readExact(n: number): Promise<Buffer> {
    while (this.buf.length < n) {
      if (this.err) throw this.err;
      if (this.ended) throw new Error('Telegram DC closed connection unexpectedly');
      await new Promise<void>((resolve, reject) => {
        this.waiters.push({ resolve, reject });
      });
    }
    const out = this.buf.subarray(0, n);
    this.buf = this.buf.subarray(n);
    return out;
  }

  async readAbridgedPacket(): Promise<Buffer> {
    const first = (await this.readExact(1))[0];
    let lenBytes = 0;
    if (first === 0x7f) {
      const hdr = await this.readExact(3);
      const words = hdr[0] | (hdr[1] << 8) | (hdr[2] << 16);
      lenBytes = words * 4;
    } else if (first >= 0x80) {
      // Quick ack (4 bytes total, already consumed 1 byte -> consume remaining 3 and ignore by reading next packet)
      await this.readExact(3);
      return this.readAbridgedPacket();
    } else {
      lenBytes = first * 4;
    }
    if (lenBytes <= 0 || lenBytes > 2 * 1024 * 1024) {
      throw new Error(`Invalid MTProto packet length (${lenBytes})`);
    }
    return this.readExact(lenBytes);
  }
}

type DecodedBodyOutcome =
  | { type: 'logged_out' }
  | { type: 'already_terminated' }
  | { type: 'retry_salt'; newSalt: bigint }
  | { type: 'retry_time'; timeOffsetSec: number }
  | { type: 'retry_seqno' }
  | { type: 'retry_without_init' }
  | { type: 'new_session'; newSalt: bigint }
  | { type: 'ignore' }
  | { type: 'rpc_error'; code: number; message: string };

const ALREADY_DEAD_ERRORS = [
  'AUTH_KEY_UNREGISTERED',
  'AUTH_KEY_INVALID',
  'SESSION_REVOKED',
  'SESSION_EXPIRED',
  'USER_DEACTIVATED',
  'USER_DEACTIVATED_BAN',
];

function interpretMtprotoMessage(
  body: Buffer,
  msgId: bigint,
  targetReqMsgId: bigint,
): DecodedBodyOutcome[] {
  if (body.length < 4) return [{ type: 'ignore' }];
  const ctor = body.readUInt32LE(0);

  // gzip_packed#3072cfa1
  if (ctor === 0x3072cfa1) {
    const { data } = readTlBytes(body, 4);
    const inflated = zlib.gunzipSync(data);
    return interpretMtprotoMessage(inflated, msgId, targetReqMsgId);
  }

  // msg_container#73f1f8dc
  if (ctor === 0x73f1f8dc) {
    const count = body.readInt32LE(4);
    let offset = 8;
    const outcomes: DecodedBodyOutcome[] = [];
    for (let i = 0; i < count; i += 1) {
      if (offset + 16 > body.length) break;
      const innerMsgId = body.readBigInt64LE(offset);
      const _seqno = body.readInt32LE(offset + 8);
      const bytesLen = body.readInt32LE(offset + 12);
      offset += 16;
      if (offset + bytesLen > body.length) break;
      const innerBody = body.subarray(offset, offset + bytesLen);
      offset += bytesLen;
      outcomes.push(...interpretMtprotoMessage(innerBody, innerMsgId, targetReqMsgId));
    }
    return outcomes;
  }

  // new_session_created#9ec20908
  if (ctor === 0x9ec20908 && body.length >= 28) {
    const newSalt = body.readBigInt64LE(20);
    return [{ type: 'new_session', newSalt }];
  }

  // bad_server_salt#edab447b
  if (ctor === 0xedab447b && body.length >= 28) {
    const newSalt = body.readBigInt64LE(20);
    return [{ type: 'retry_salt', newSalt }];
  }

  // bad_msg_notification#a7eff811
  if (ctor === 0xa7eff811 && body.length >= 20) {
    const errorCode = body.readInt32LE(16);
    if (errorCode === 16 || errorCode === 17) {
      const serverSec = Number(msgId >> 32n);
      const localSec = Math.floor(Date.now() / 1000);
      return [{ type: 'retry_time', timeOffsetSec: serverSec - localSec }];
    }
    if (errorCode === 32 || errorCode === 33) {
      return [{ type: 'retry_seqno' }];
    }
    return [{ type: 'ignore' }];
  }

  // msgs_ack#62d6b459
  if (ctor === 0x62d6b459) {
    return [{ type: 'ignore' }];
  }

  // rpc_result#f35c6d01
  if (ctor === 0xf35c6d01 && body.length >= 16) {
    const reqMsgId = body.readBigInt64LE(4);
    if (reqMsgId !== targetReqMsgId) {
      return [{ type: 'ignore' }];
    }
    const inner = body.subarray(12);
    return interpretMtprotoMessage(inner, msgId, targetReqMsgId);
  }

  // rpc_error#2144ca19
  if (ctor === 0x2144ca19 && body.length >= 12) {
    const errorCode = body.readInt32LE(4);
    const { data } = readTlBytes(body, 8);
    const errorMessage = data.toString('utf8');
    if (ALREADY_DEAD_ERRORS.some((code) => errorMessage.includes(code))) {
      return [{ type: 'already_terminated' }];
    }
    if (
      errorMessage.includes('INPUT_CONSTRUCTOR_INVALID') ||
      errorMessage.includes('CONNECTION_API_ID_INVALID')
    ) {
      return [{ type: 'retry_without_init' }];
    }
    return [{ type: 'rpc_error', code: errorCode, message: errorMessage }];
  }

  // auth.loggedOut#c3a2835f or boolTrue#997275b5
  if (ctor === 0xc3a2835f || ctor === 0x997275b5) {
    return [{ type: 'logged_out' }];
  }

  return [{ type: 'ignore' }];
}

export async function terminateTelegramBotSessionWithHexKey(
  session: ParsedTgHexSession,
  credentials?: Partial<TgApiCredentials>,
): Promise<{ ok: true; alreadyTerminated: boolean; dcId: number }> {
  const authKey = Buffer.from(session.authKeyHex, 'hex');
  if (authKey.length !== 256) {
    throw new Error('Invalid Telegram auth hex key length.');
  }
  const expectedAuthKeyId = sha1(authKey).subarray(12, 20);

  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: session.ip, port: session.port });
    let finished = false;
    const finish = (err: Error | null, res?: { ok: true; alreadyTerminated: boolean; dcId: number }) => {
      if (finished) return;
      finished = true;
      socket.destroy();
      if (err) reject(err);
      else if (res) resolve(res);
    };

    socket.setTimeout(15000);
    socket.on('timeout', () => {
      finish(new Error('Timed out connecting to Telegram DC server. Please try again.'));
    });
    socket.on('error', (err) => {
      finish(new Error(`Telegram DC connection error: ${err.message}`));
    });

    socket.on('connect', () => {
      void (async () => {
        try {
          // Abridged MTProto transport handshake
          socket.write(Buffer.from([0xef]));
          const reader = new SocketReader(socket);

          let salt = 0n;
          let sessionId = crypto.randomBytes(8);
          let seqCounter = 0;
          let timeOffsetSec = 0;
          let lastMsgId = 0n;
          let useInitConnection = true;

          const nextMessageId = () => {
            const nowSec = Math.floor(Date.now() / 1000) + timeOffsetSec;
            const nowMs = Date.now() % 1000;
            let candidate = (BigInt(nowSec) << 32n) + (BigInt(nowMs) << 22n);
            candidate = candidate & ~3n;
            if (candidate <= lastMsgId) {
              candidate = lastMsgId + 4n;
            }
            lastMsgId = candidate;
            return candidate;
          };

          const sendLogOut = (): bigint => {
            const rpcPayload = buildAuthLogOutPayload(useInitConnection, credentials);
            const msgId = nextMessageId();
            const seqNo = seqCounter * 2 + 1;
            seqCounter += 1;

            const header = Buffer.allocUnsafe(32);
            header.writeBigInt64LE(salt, 0);
            sessionId.copy(header, 8);
            header.writeBigInt64LE(msgId, 16);
            header.writeInt32LE(seqNo, 24);
            header.writeInt32LE(rpcPayload.length, 28);

            const baseLen = 32 + rpcPayload.length;
            let padLen = 16 - (baseLen % 16);
            if (padLen < 12) padLen += 16;
            const padding = crypto.randomBytes(padLen);

            const plaintext = Buffer.concat([header, rpcPayload, padding]);
            const msgKey = sha256(Buffer.concat([authKey.subarray(88, 120), plaintext])).subarray(8, 24);
            const { aesKey, aesIv } = deriveMtprotoKeys(authKey, msgKey, 0);
            const ciphertext = aes256IgeEncrypt(plaintext, aesKey, aesIv);
            const packet = Buffer.concat([expectedAuthKeyId, msgKey, ciphertext]);
            socket.write(frameAbridgedPacket(packet));
            return msgId;
          };

          let currentReqMsgId = sendLogOut();

          for (let attempt = 0; attempt < 12; attempt += 1) {
            const pkt = await reader.readAbridgedPacket();
            if (pkt.length === 4) {
              const transportCode = pkt.readInt32LE(0);
              if (transportCode === -404) {
                return finish(null, { ok: true, alreadyTerminated: true, dcId: session.dcId });
              }
              throw new Error(`Telegram transport rejected packet (${transportCode})`);
            }
            if (pkt.length < 24) continue;

            const pktAuthKeyId = pkt.subarray(0, 8);
            if (pktAuthKeyId.readBigInt64LE(0) === 0n) {
              const errCode = pkt.length >= 24 ? pkt.readInt32LE(20) : -404;
              if (errCode === -404) {
                return finish(null, { ok: true, alreadyTerminated: true, dcId: session.dcId });
              }
              throw new Error(`Telegram rejected unencrypted packet (${errCode})`);
            }
            if (!pktAuthKeyId.equals(expectedAuthKeyId)) {
              continue;
            }

            const msgKey = pkt.subarray(8, 24);
            const encryptedData = pkt.subarray(24);
            if (encryptedData.length === 0 || encryptedData.length % 16 !== 0) {
              continue;
            }

            const { aesKey, aesIv } = deriveMtprotoKeys(authKey, msgKey, 8);
            const plaintext = aes256IgeDecrypt(encryptedData, aesKey, aesIv);
            const checkMsgKey = sha256(Buffer.concat([authKey.subarray(96, 128), plaintext])).subarray(8, 24);
            if (!checkMsgKey.equals(msgKey)) {
              throw new Error('MTProto message integrity verification failed.');
            }
            if (plaintext.length < 32) continue;

            const respMsgId = plaintext.readBigInt64LE(16);
            const respLen = plaintext.readInt32LE(28);
            if (respLen <= 0 || 32 + respLen > plaintext.length) continue;
            const body = plaintext.subarray(32, 32 + respLen);

            const outcomes = interpretMtprotoMessage(body, respMsgId, currentReqMsgId);
            let needResend = false;

            for (const o of outcomes) {
              if (o.type === 'logged_out') {
                return finish(null, { ok: true, alreadyTerminated: false, dcId: session.dcId });
              }
              if (o.type === 'already_terminated') {
                return finish(null, { ok: true, alreadyTerminated: true, dcId: session.dcId });
              }
              if (o.type === 'new_session') {
                salt = o.newSalt;
              } else if (o.type === 'retry_salt') {
                salt = o.newSalt;
                needResend = true;
              } else if (o.type === 'retry_time') {
                timeOffsetSec = o.timeOffsetSec;
                needResend = true;
              } else if (o.type === 'retry_seqno') {
                sessionId = crypto.randomBytes(8);
                seqCounter = 0;
                needResend = true;
              } else if (o.type === 'retry_without_init' && useInitConnection) {
                useInitConnection = false;
                needResend = true;
              } else if (o.type === 'rpc_error') {
                throw new Error(`Telegram refused session termination (${o.message})`);
              }
            }

            if (needResend) {
              currentReqMsgId = sendLogOut();
            }
          }

          throw new Error('Telegram did not confirm bot session termination in time.');
        } catch (err) {
          finish(err instanceof Error ? err : new Error(String(err)));
        }
      })();
    });
  });
}
