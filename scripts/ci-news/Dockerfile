FROM node:22-bookworm-slim AS cli
RUN npm install --prefix /opt/claude @anthropic-ai/claude-code@2.1.330

FROM python:3.12-slim-bookworm
ARG AGENT_UID=1001
# Claude Code 的命令隔离要 bubblewrap 和 socat；缺一个，代理的每条命令都会被拒。
RUN apt-get update && apt-get install -y --no-install-recommends bubblewrap curl git libatomic1 libstdc++6 socat fonts-noto-cjk \
    && bwrap --version && socat -V >/dev/null \
    && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir Pillow && python -c "from PIL import ImageFont; ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', 28, index=2)"
COPY image_labels.py /opt/image_labels.py
RUN useradd -M -d /tmp/claude-home -u "$AGENT_UID" translator
COPY --from=cli /usr/local/bin/node /usr/local/bin/node
COPY --from=cli /opt/claude /opt/claude
ENV HOME=/tmp/claude-home PYTHONDONTWRITEBYTECODE=1 PYTHONUTF8=1 CLAUDE_CODE_SUBPROCESS_ENV_SCRUB=1
WORKDIR /framework
ENTRYPOINT ["/opt/claude/node_modules/.bin/claude", "-p", "--no-session-persistence"]
