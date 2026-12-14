// 予算の通知（Pub/Sub の push）を受け、費用が予算以上なら portfolio-chat から allUsers の run.invoker を外す。
// 自動では戻さない。戻すときは gcloud run services add-iam-policy-binding で allUsers を足す。
import { createServer } from 'node:http';

const PROJECT = process.env.GOOGLE_CLOUD_PROJECT || 'masaharu-portfolio-1212';
const TARGET = `projects/${PROJECT}/locations/asia-northeast1/services/portfolio-chat`;
const PORT = Number(process.env.PORT || 8080);

async function token() {
    const res = await fetch('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token', {
        headers: { 'Metadata-Flavor': 'Google' },
    });
    return (await res.json()).access_token;
}

async function run(method, body) {
    const res = await fetch(`https://run.googleapis.com/v2/${TARGET}:${method}`, {
        method: body ? 'POST' : 'GET',
        headers: { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json' },
        body: body && JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(`${method} ${res.status}: ${JSON.stringify(data).slice(0, 300)}`);
    return data;
}

async function closePublicAccess() {
    const policy = await run('getIamPolicy');
    const before = JSON.stringify(policy.bindings ?? []);
    policy.bindings = (policy.bindings ?? [])
        .map((b) => (b.role === 'roles/run.invoker' ? { ...b, members: b.members.filter((m) => m !== 'allUsers') } : b))
        .filter((b) => b.members.length);
    if (JSON.stringify(policy.bindings) === before) return false;
    await run('setIamPolicy', { policy });
    return true;
}

createServer(async (req, res) => {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    let data;
    try {
        data = JSON.parse(Buffer.from(JSON.parse(raw).message.data, 'base64').toString());
    } catch {
        return res.writeHead(204).end(); // 形の壊れたメッセージは再送させない
    }
    try {
        const over = data.costAmount >= data.budgetAmount;
        const closed = over ? await closePublicAccess() : false;
        console.log(JSON.stringify({ costAmount: data.costAmount, budgetAmount: data.budgetAmount, over, closed }));
        res.writeHead(204).end();
    } catch (e) {
        console.error(e);
        res.writeHead(500).end(); // IAM の失敗は Pub/Sub に再送させる
    }
}).listen(PORT);
