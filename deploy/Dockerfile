ARG APP_BASE_IMAGE=ghcr.io/ayaka-notes/overleaf-pro:6.3.4@sha256:83eb25c091b9ddd8f7a8bd8d60ee96163e294d9467626d1097ff7913637ea2a8
ARG TEXLIVE_FULL_IMAGE=ghcr.io/ayaka-notes/texlive-full:2026.1@sha256:385f0bf4bc5c4814191b84f9a93829cd56f5054ae36e223ef2310e6fa932805d

FROM ${APP_BASE_IMAGE} AS app-base
FROM ${TEXLIVE_FULL_IMAGE} AS texlive-full
FROM app-base

COPY --from=texlive-full /usr/local/texlive/2026/ /usr/local/texlive/2026/
# Keep the application's TeX security settings when importing the distribution.
COPY --from=app-base /usr/local/texlive/2026/texmf.cnf /usr/local/texlive/2026/texmf.cnf
RUN tlmgr option repository https://ctan.math.illinois.edu/systems/texlive/tlnet \
    && tlmgr path add && mktexlsr

COPY deploy/texlive-compat /opt/ayakaleaf/texlive-compat
RUN python3 /opt/ayakaleaf/texlive-compat/install.py && mktexlsr

COPY services/web/modules/workbench/app/src/skills/revision-comparison /opt/ayakaleaf/skills/revision-comparison
COPY services/web/modules/workbench/app/src/skills/revision-comparison /overleaf/services/web/modules/workbench/app/src/skills/revision-comparison
COPY services/web/modules/workbench/app/src/RevisionComparison.mjs \
     services/web/modules/workbench/app/src/WorkbenchAiClient.mjs \
     services/web/modules/workbench/app/src/WorkbenchController.mjs \
     /overleaf/services/web/modules/workbench/app/src/
