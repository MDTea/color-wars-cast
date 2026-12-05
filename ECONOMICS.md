# Color Wars Cast: economics

<!--
Copy this file to ECONOMICS.md in the root of your repo, then fill it.
Use your own numbers from Langfuse. Do not make up numbers.
Replace every ___ and every line in angle brackets < >.
Short sentences are fine. A TA grades it (ECONOMICS, 10 points).
-->

## 1. What one viewer costs

Where the numbers come from: Langfuse project `class-example-6`, session (broadcast) ids `7f72e7f2-18cf-4ca2-983e-2e1ad0f314c4` (Fenrir).
Game: `r01-s01` (red `Bot 4` vs blue `Bot 1`). Voice: `Fenrir`. Persona: `ScreenSaver`.

| Number                                   | Value    | Where I found it                                                                                                         |
| ---------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------ |
| Lines in the broadcast                   | 20       | Langfuse: generations in the trace                                                                                       |
| Cost per line (average)                  | $0.01055 | Langfuse: trace cost / lines ($0.211 / 20)                                                                               |
| Cost per game (one 2-minute broadcast)   | $0.211   | Langfuse: the trace's total cost                                                                                         |
| Latency (update to first audio, average) | 849 ms   | Langfuse metadata `latencyMs`: average of 11 of the 20 lines (9,341 / 11)                                                |
| Audio seconds per game                   | 156.8 s  | Langfuse metadata `audioSeconds`: sum of all 20 lines                                                                    |
| Cost per viewer-hour                     | $6.44    | Cost per game x (60 / game minutes): $0.211 x (60 / 1.97). The trace ran 22:10:33 to 22:12:31, which is 118 s = 1.97 min |

Which part costs the most: text in, audio in, text out (thinking) or audio out?
Audio in costs the most. The model hears its own earlier lines again as input, so audio in grows as the session goes on.

Note: the 20 Fenrir lines hold 156.8 s of speech, but the trace spans only 118 s (22:10:33 to 22:12:31). I checked the times and they are right, and I do not know why they differ. The Charon trace does not have this gap: it spans 153 s (22:04:19 to 22:06:52) and holds 153.4 s of audio. I used 118 s for the Fenrir viewer-hour. If the real length were 156.8 s, it would be about $4.84 instead of $6.44. Charon, my pick, is $0.196 x (60 / 2.55) = $4.61 per viewer-hour.

## 2. Two voices or two personas

I compared: two voices, Fenrir and Charon, with the same persona (ScreenSaver), on the same game (`r01-s01`, Bot 4 vs Bot 1).
Fenrir session `7f72e7f2-18cf-4ca2-983e-2e1ad0f314c4`. Charon session `fd9dc04c-7041-4a05-adca-9f68819a1d07`.

|                               | Option A: Fenrir                                                                                                                                                  | Option B: Charon                                                                                                      |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Lines                         | 20                                                                                                                                                                | 19                                                                                                                    |
| Cost per game                 | $0.211                                                                                                                                                            | $0.196                                                                                                                |
| Cost per line                 | $0.01055                                                                                                                                                          | $0.01032                                                                                                              |
| Audio seconds per game        | 156.8                                                                                                                                                             | 153.4                                                                                                                 |
| Latency (average)             | 849 ms (11 lines)                                                                                                                                                 | 960 ms (15 lines)                                                                                                     |
| Biggest cost part             | audio in                                                                                                                                                          | text in                                                                                                               |
| Which sounded better, and why | Not as good. Too chipper for a game called Color Wars. But I liked its word choices: it acted like a TV host, gave the players stage names and used alliteration. | Better. Its tone fits the fight. It was more informative, and its numbers raised the stakes in a way TV-speak cannot. |

Charon is cheaper ($0.196 against $0.211 a game, about 7% less) and it sounded better to me. So the better voice costs less, and it is worth it. The gap is small, so cost should not decide the voice: sound and word choice should.

## 3. My price

Model (pick one): subscription.

|                                       | Value                                                          |
| ------------------------------------- | -------------------------------------------------------------- |
| Price                                 | $12.99 per month                                               |
| Cost to serve that unit               | $11.53 (2.5 hours a month, the middle of my 2 to 3 hour guess) |
| Gross margin = (price - cost) / price | 11.3%                                                          |

How I worked out the cost of one unit:
I use Charon, the voice I chose. Its cost is $0.196 per game, and its broadcast lasted 2.55 minutes, so a viewer-hour costs $0.196 x (60 / 2.55) = $4.61.
I guess a subscriber watches 2 to 3 hours a month. A Color War lasts about 3 minutes, so that is 40 to 60 battles a month. The cost depends on the hours:

| Hours a month         | Cost to serve | Gross margin at $12.99 |
| --------------------- | ------------- | ---------------------- |
| 2                     | $9.22         | 29.0%                  |
| 2.5 (my middle guess) | $11.53        | 11.3%                  |
| 3                     | $13.83        | -6.5%                  |

Break-even is $12.99 / $4.61 = 2.8 hours a month, about 56 battles. A subscriber who watches more than that costs more than they pay. The hours per month are my guess, not a measured number.

The margin counts only the $12.99 plan. Add-ons would bring in more, but I have not measured what they cost to serve, so I leave them out of the margin:

- Profile extras, as on Discord Nitro, for example a "Crimson Canaries" profile picture frame for $1.99.
- Premium emoji packs, for example 10 emojis for $3.99, for the comment section on every match, where people type comments or send emojis.
  This is a proposal. The app has no payments or comment section, and neither changes the commentator cost I measured.

Why a customer would pay this price:
The commentator makes a game easy to follow, and the add-ons let fans show support for a team color or a player, the way Discord Nitro lets people customize a profile.

## 4. One residual risk

Heavy viewers. Every hour of commentary costs me about $4.61, and the $12.99 plan only covers 2.8 hours a month. My guess is 2 to 3 hours, so I am already close to the line. If subscribers watch more than I think, the plan loses money, and the people who like it most cost the most.

What I would do: after launch, track the average hours each subscriber watches. If it goes above 2.8 hours, I would put an hour limit on the $12.99 plan, or raise the price. The profile and emoji add-ons would also help, since fans who spend more hours can also buy more of them. But I have not measured what the add-ons cost to serve or how many people would buy them.
