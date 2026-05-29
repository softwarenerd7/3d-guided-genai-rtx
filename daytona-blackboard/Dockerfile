# Daytona snapshot image for the Blackboard stack:
# Co(lab), Electrobun, GoldfishDB, and Cottontail.
#
# Build locally:
#   daytona snapshot create blackboard-stack --dockerfile ./Dockerfile
#
# Or use the TypeScript helpers in this directory (see README.md).

FROM debian:bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive
ENV BLACKBOARD_HOME=/home/daytona/blackboard
ENV PATH="/root/.bun/bin:${PATH}"

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    git \
    unzip \
    build-essential \
    cmake \
    pkg-config \
    python3 \
    libgtk-3-dev \
    libwebkit2gtk-4.1-dev \
    libayatana-appindicator3-dev \
    librsvg2-dev \
  && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
  && apt-get install -y --no-install-recommends nodejs \
  && curl -fsSL https://bun.sh/install | bash \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /home/daytona

COPY scripts/bootstrap.sh /usr/local/bin/blackboard-bootstrap.sh
RUN chmod +x /usr/local/bin/blackboard-bootstrap.sh

RUN mkdir -p "${BLACKBOARD_HOME}" \
  && blackboard-bootstrap.sh --clone-only

COPY examples/ /home/daytona/examples/
COPY scripts/verify-stack.sh /usr/local/bin/blackboard-verify.sh
RUN chmod +x /usr/local/bin/blackboard-verify.sh

# Optional: uncomment to bake verification into the image (adds build time).
# RUN blackboard-verify.sh --quick

WORKDIR ${BLACKBOARD_HOME}

CMD ["/bin/bash"]
