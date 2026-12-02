FROM ghcr.io/actions/actions-runner:2.338.2@sha256:6d0b2d80d80f143f77dcb676e50920100bbb547e39e883454d57f45ab8c31300

# Keep GitHub CLI available for repository tooling used by Actions jobs.
USER root
ENV RUNNER_ALLOW_RUNASROOT=1
RUN apt-get update \
    && apt-get install -y --no-install-recommends gh util-linux \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /opt/actions-runner \
    && cp -a /home/runner/. /opt/actions-runner/

COPY runner-entrypoint.sh /usr/local/bin/runner-entrypoint
RUN chmod 755 /usr/local/bin/runner-entrypoint
RUN chmod 777 /tmp

WORKDIR /home/runner
ENTRYPOINT ["/usr/local/bin/runner-entrypoint"]
CMD ["./run.sh"]
