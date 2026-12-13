{{- define "presmium.name" -}}
{{- if gt (len .Release.Name) 48 -}}
{{- printf "%s-%s" (.Release.Name | trunc 39 | trimSuffix "-") (sha256sum .Release.Name | trunc 8) -}}
{{- else -}}
{{- .Release.Name -}}
{{- end -}}
{{- end -}}

{{- define "presmium.selector" -}}
app.kubernetes.io/name: presmium
app.kubernetes.io/instance: {{ .root.Release.Name }}
app.kubernetes.io/component: {{ .component }}
{{- end -}}

{{- define "presmium.image" -}}
{{- printf "%s/presmium-cloud-%s:%s" (.root.Values.imageRegistry | trimSuffix "/") .component (.root.Values.imageTag | default .root.Chart.AppVersion) -}}
{{- end -}}

{{- define "presmium.secret" -}}
- name: {{ .name }}
  valueFrom:
    secretKeyRef:
      name: {{ required "existingSecret must name a Kubernetes Secret" .root.Values.existingSecret | quote }}
      key: {{ .key }}
{{- end -}}

{{- define "presmium.security" -}}
runAsNonRoot: true
allowPrivilegeEscalation: false
capabilities:
  drop: [ALL]
{{- end -}}
