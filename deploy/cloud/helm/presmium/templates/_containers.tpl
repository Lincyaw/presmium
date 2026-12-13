{{- define "presmium.apiEnv" -}}
envFrom:
  - configMapRef:
      name: {{ include "presmium.name" . }}-config
env:
  {{- include "presmium.secret" (dict "root" . "name" "POSTGRES_PASSWORD" "key" "database-password") | nindent 2 }}
  - name: CLOUD_DATABASE_URL
    value: postgresql://presmium:$(POSTGRES_PASSWORD)@{{ include "presmium.name" . }}-database:5432/presmium
  {{- include "presmium.secret" (dict "root" . "name" "CLOUD_OIDC_CLIENT_SECRET" "key" "oidc-client-secret") | nindent 2 }}
  {{- include "presmium.secret" (dict "root" . "name" "CLOUD_HUB_API_TOKEN" "key" "hub-api-token") | nindent 2 }}
  {{- include "presmium.secret" (dict "root" . "name" "CLOUD_S3_ACCESS_KEY_ID" "key" "s3-access-key") | nindent 2 }}
  {{- include "presmium.secret" (dict "root" . "name" "CLOUD_S3_SECRET_ACCESS_KEY" "key" "s3-secret-key") | nindent 2 }}
{{- end -}}

{{- define "presmium.container.api" -}}
- name: api
  image: {{ include "presmium.image" (dict "root" . "component" "api") | quote }}
  {{- include "presmium.apiEnv" . | nindent 2 }}
  securityContext:
    {{- include "presmium.security" . | nindent 4 }}
    readOnlyRootFilesystem: true
  startupProbe:
    httpGet:
      path: /ready
      port: 8787
    failureThreshold: 60
    periodSeconds: 5
  readinessProbe:
    httpGet:
      path: /ready
      port: 8787
  livenessProbe:
    tcpSocket:
      port: 8787
  resources:
    requests:
      cpu: 100m
      memory: 256Mi
  volumeMounts:
    - name: tmp
      mountPath: /tmp
{{- end -}}

{{- define "presmium.container.keycloak" -}}
- name: keycloak
  image: {{ include "presmium.image" (dict "root" . "component" "keycloak") | quote }}
  args: [start, --optimized, --import-realm]
  envFrom:
    - configMapRef:
        name: {{ include "presmium.name" . }}-config
  env:
    - name: KC_DB
      value: postgres
    - name: KC_DB_URL
      value: jdbc:postgresql://{{ include "presmium.name" . }}-identity-db:5432/keycloak
    - name: KC_DB_USERNAME
      value: keycloak
    - name: KC_CACHE
      value: local
    - name: KC_HTTP_ENABLED
      value: "true"
    - name: KC_PROXY_HEADERS
      value: xforwarded
    - name: KC_HOSTNAME_STRICT
      value: "true"
    - name: KC_BOOTSTRAP_ADMIN_USERNAME
      value: {{ .Values.keycloak.admin | quote }}
    {{- include "presmium.secret" (dict "root" . "name" "KC_DB_PASSWORD" "key" "identity-db-password") | nindent 4 }}
    {{- include "presmium.secret" (dict "root" . "name" "KC_BOOTSTRAP_ADMIN_PASSWORD" "key" "keycloak-admin-password") | nindent 4 }}
    {{- include "presmium.secret" (dict "root" . "name" "CLOUD_OIDC_CLIENT_SECRET" "key" "oidc-client-secret") | nindent 4 }}
    {{- include "presmium.secret" (dict "root" . "name" "CLOUD_HUB_CLIENT_SECRET" "key" "hub-client-secret") | nindent 4 }}
  securityContext:
    {{- include "presmium.security" . | nindent 4 }}
  startupProbe:
    httpGet:
      path: /health/ready
      port: 9000
    failureThreshold: 60
    periodSeconds: 5
  readinessProbe:
    httpGet:
      path: /health/ready
      port: 9000
  livenessProbe:
    httpGet:
      path: /health/live
      port: 9000
  resources:
    requests:
      cpu: 250m
      memory: 512Mi
    limits:
      memory: 2Gi
  volumeMounts:
    - name: files
      mountPath: /opt/keycloak/data/import
      readOnly: true
{{- end -}}

{{- define "presmium.container.hub" -}}
- name: hub
  image: {{ .Values.images.hub | quote }}
  command: [jupyterhub, -f, /etc/presmium/jupyterhub_config.py]
  envFrom:
    - configMapRef:
        name: {{ include "presmium.name" . }}-config
  env:
    {{- include "presmium.secret" (dict "root" . "name" "CONFIGPROXY_AUTH_TOKEN" "key" "proxy-token") | nindent 4 }}
    {{- include "presmium.secret" (dict "root" . "name" "JUPYTERHUB_CRYPT_KEY" "key" "hub-crypt-key") | nindent 4 }}
    {{- include "presmium.secret" (dict "root" . "name" "CLOUD_HUB_API_TOKEN" "key" "hub-api-token") | nindent 4 }}
    {{- include "presmium.secret" (dict "root" . "name" "CLOUD_HUB_CLIENT_SECRET" "key" "hub-client-secret") | nindent 4 }}
  securityContext:
    {{- include "presmium.security" . | nindent 4 }}
  startupProbe:
    httpGet:
      path: /studio/hub/health
      port: 8081
    failureThreshold: 60
    periodSeconds: 5
  readinessProbe:
    httpGet:
      path: /studio/hub/health
      port: 8081
  livenessProbe:
    httpGet:
      path: /studio/hub/health
      port: 8081
  resources:
    requests:
      cpu: 100m
      memory: 256Mi
  volumeMounts:
    - name: data
      mountPath: /srv/jupyterhub/data
    - name: files
      mountPath: /etc/presmium
      readOnly: true
    - name: hub-templates
      mountPath: /srv/jupyterhub/templates
      readOnly: true
- name: proxy
  image: {{ .Values.images.proxy | quote }}
  args: [--ip, 0.0.0.0, --port, "8000", --api-ip, 127.0.0.1, --api-port, "8001"]
  env:
    {{- include "presmium.secret" (dict "root" . "name" "CONFIGPROXY_AUTH_TOKEN" "key" "proxy-token") | nindent 4 }}
  securityContext:
    {{- include "presmium.security" . | nindent 4 }}
    readOnlyRootFilesystem: true
  readinessProbe:
    tcpSocket:
      port: 8000
  livenessProbe:
    tcpSocket:
      port: 8000
  resources:
    requests:
      cpu: 50m
      memory: 64Mi
{{- end -}}

{{- define "presmium.container.entrance" -}}
- name: caddy
  image: {{ .Values.images.entrance | quote }}
  # The image's binary has a file capability. Copy it before running on an unprivileged port.
  command: [sh, -ec, 'cp /usr/bin/caddy /tmp/caddy && exec /tmp/caddy run --config /etc/presmium/Caddyfile --adapter caddyfile']
  env:
    - name: XDG_DATA_HOME
      value: /tmp
  securityContext:
    {{- include "presmium.security" . | nindent 4 }}
    readOnlyRootFilesystem: true
  readinessProbe:
    tcpSocket:
      port: 8080
  livenessProbe:
    tcpSocket:
      port: 8080
  resources:
    requests:
      cpu: 50m
      memory: 64Mi
  volumeMounts:
    - name: tmp
      mountPath: /tmp
    - name: files
      mountPath: /etc/presmium
      readOnly: true
    - name: caddy-config
      mountPath: /config
    {{- if .Values.nodePort.enabled }}
    - name: entrance-tls
      mountPath: /etc/presmium/tls
      readOnly: true
    {{- end }}
{{- end -}}

{{- define "presmium.container.object-store" -}}
- name: object-store
  image: {{ .Values.images.objectStore | quote }}
  args: [--port, ":9000", --quiet, posix, /data]
  env:
    - name: VGW_REGION
      value: us-east-1
    {{- include "presmium.secret" (dict "root" . "name" "ROOT_ACCESS_KEY_ID" "key" "s3-access-key") | nindent 4 }}
    {{- include "presmium.secret" (dict "root" . "name" "ROOT_SECRET_ACCESS_KEY" "key" "s3-secret-key") | nindent 4 }}
  securityContext:
    {{- include "presmium.security" . | nindent 4 }}
    readOnlyRootFilesystem: true
  readinessProbe:
    tcpSocket:
      port: 9000
  livenessProbe:
    tcpSocket:
      port: 9000
  resources:
    requests:
      cpu: 100m
      memory: 128Mi
  volumeMounts:
    - name: data
      mountPath: /data
    - name: tmp
      mountPath: /tmp
{{- end -}}
