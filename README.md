# IntelWatch: three regional Telegram intel bots

One codebase, three instances: Bangladesh, China, Manipur. Each bot pushes every qualifying
defence / military / national-security / threat item for its region to Anurag's Telegram,
in his exact message format.

## Message format (fixed, do not change)

```
<headline>
News time: 30 Dec, 19:15 IST

Sir,
<source link on its own line>
<brief: what the source reports, then what the source is>
Regards
```

Rules kept in code:
- One item per message. No digest batching, no waiting for a second source.
- De-duplication is per story: the same event from several outlets is one message with an
  "also carried by" line. A different event is never suppressed.
- Google News redirect links are decoded to the real publisher URL before sending. A redirect
  link is never sent.
- Times are the article's own publish time converted to IST.
- Filtered out: cricket, entertainment, horoscopes, year-enders, previews, video pages,
  and anything older than the window (default 36 h).

## Sources (checked live on 2026-12-30 23:45 IST)

Direct feeds, fetched every tick (fastest path):
- Bangladesh: Prothom Alo English
- China: Global Times, SCMP, CGTN, The Diplomat
- Manipur: Morung Express, Nagaland.News, Ukhrul Times, NorthEast Now
- Shared, routed by region keywords: The Hindu (national), Hindustan Times (India),
  Times of India (world), PIB

Google News query feeds per region (the workhorse for everything else): Bangladesh army /
border / BGB / Hasina; PLA / LAC / Taiwan / South China Sea; Manipur + Assam Rifles / SoO /
Tangkhul / Kuki / Naga.

Outlets with no reachable feed from a server, reached only through Google News
(Cloudflare bot protection, dead feed, or no feed at all): The Business Standard, The Daily
Star, Banglatribune, Dhaka Tribune, bdnews24, Jugantor, Ittefaq, Kaler Kantho, Samakal,
New Age, Imphal Free Press (site moved to ifp.co.in, feed 404), Eastern Mirror, Sangai
Express, InsideNE, ANI, The Tribune, Xinhua, China Daily.

## Realistic detection latency (publication to Telegram)

| Source class | GitHub Actions ticker (5 min cron, real drift 5-15 min) | Cloudflare Worker cron (1-2 min) |
| --- | --- | --- |
| Direct RSS feeds above | 8-20 min | 3-8 min |
| Google News only outlets | 15-35 min | 10-30 min |
| Government / service releases on a public page | 15-35 min | 10-30 min |
| X, Facebook, Instagram | not read by this pipeline (no free path) | same |
| Telegram channels | not read | not read without a Telegram session credential |

"No lag at all" is not achievable for free: X's filtered stream and Meta's firehose are paid.

## Setup

1. Create a **public** repo (public = unlimited Actions minutes; private would burn the
   2000 min/month free tier in a week).
2. Push this folder to it.
3. Repo Settings → Secrets and variables → Actions, add:
   - `BOT_TOKEN_BD`, `BOT_TOKEN_CN`, `BOT_TOKEN_MN`: the three BotFather tokens
   - `CHAT_ID_BD`, `CHAT_ID_CN`, `CHAT_ID_MN`: his Telegram chat id for each bot
     (send `/start` to a bot, then read the id from `https://api.telegram.org/bot<token>/getUpdates`)
4. Actions tab → enable workflows. `intel-push` runs every 5 minutes, `intel-commands`
   every 10 minutes to answer /status, /sources, /latest, /mute, /unmute, /help.
5. Test locally without sending: `REGION=manipur MODE=dry node intelwatch.mjs`

State lives in `state/<region>.json` and is committed back by the workflow so the same
story is never sent twice. It holds hashes and sent headlines only, never a secret.

## Moving the ticker to Cloudflare (for the faster number)

The script is plain `fetch` + no Node-only APIs except `fs` for state. A Worker version
swaps `fs` for KV and the cron trigger for `[triggers] crons = ["* * * * *"]`. That is the
only way to hold the 3-8 minute band; GitHub's scheduler cannot.
