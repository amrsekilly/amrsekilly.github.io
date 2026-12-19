---
title: "TMux saving the day in 2020 [A Step-By-Step Guide] 🔥"
description: "Throughout the years, tmux has been one of the top productivity tools I use daily. It lets you manage multiple projects simultaneously in the terminal."
pubDate: 2020-07-06
heroImage: "/images/writing/tmux-getting-started/tmux.png"
tags: ["Productivity", "Terminal", "Tooling"]
legacySlug: "TMux-saving-the-day-in-2020-A-Step-By-Step-Guide"
lang: "en"
---

## TL;DR

Throughout the years, [tmux](https://github.com/tmux/tmux/wiki) has been on the top of the productivity tools that I use on a daily basis. It allows me to manage multiple projects simultaneously with ease in the terminal.

## What's tmux?

Simply put, tmux (Terminal Multiplexer) is a tool that you can use to easily manage working on projects in the terminal.

It allows you to have multiple sessions, in each session you can have multiple windows, and you can split each window into several panes.

You can think of a session as the biggest unit you could have in tmux, the window is a smaller part, and the panes are the smallest part of any window.

Any window could be split up to as many panes as you like. Personally, I prefer having at least 2 to 3 panes per project (window).

## My setup

Back in the days when I first started using tmux, I was using Linux as my main OS. When I wrote this guide, I was using it on macOS 10.15.3.

### My setup on Mac consists of

1. [iTerm2](https://www.iterm2.com/).
2. [tmux](https://github.com/tmux/tmux/wiki).

## Setting up tmux on macOS

- Install tmux via Homebrew:

```bash
brew install tmux
```

- After downloading, check the version:

```bash
tmux -V
```

- Start an unnamed session:

```bash
tmux
```

![Start an unnamed session](/images/writing/tmux-getting-started/unnamed.png)

- Exit tmux:

```bash
exit
```

![exit tmux](/images/writing/tmux-getting-started/exit.png)

- Start a named session:

```bash
tmux new -t someProject
```

![start a named session](/images/writing/tmux-getting-started/named.png)

- Detach a session to keep it running in the background:

```bash
tmux detach
```

![detach a session](/images/writing/tmux-getting-started/detach.png)

- Re-attach to a detached session:

```bash
tmux attach -t someProject
```

- List all tmux sessions:

```bash
tmux ls
```

![list all tmux sessions](/images/writing/tmux-getting-started/ls.png)

- The tmux prefix (the keys you press before any of the next shortcuts) is **Control + b**.

- Rename the current session:

```bash
<prefix> + $
```

![Change the session's number](/images/writing/tmux-getting-started/number.png)

- Change window name:

```bash
<prefix> + ,
```

![Change Window Name](/images/writing/tmux-getting-started/window-name.png)

- Kill the current window:

```bash
<prefix> + &
```

- Split window into panes vertically (top/bottom):

```bash
<prefix> + "
```

![split vertically](/images/writing/tmux-getting-started/vertically.png)

- Split horizontally (left/right):

```bash
<prefix> + %
```

![Split Horizontally](/images/writing/tmux-getting-started/horizontally.png)

- Kill the current pane:

```bash
<prefix> + x
```

or type:

```bash
exit
```

- Kill all existing sessions:

```bash
tmux kill-server
```

## Configuring the mouse for scrolling and navigation

I noticed on macOS using iTerm2 that the mouse can't resize panes, scroll, or switch between panes by default. Sometimes using the mouse makes things easier.

### To enable mouse support

```bash
nano ~/.tmux.conf
```

Paste this into the file:

```bash
set-option -g mouse on
```

Save the file and reload:

```bash
tmux source ~/.tmux.conf
```

Voila, your mouse is functional in tmux now! 🚀🔥

> I hope this article helps you become more productive at work.
