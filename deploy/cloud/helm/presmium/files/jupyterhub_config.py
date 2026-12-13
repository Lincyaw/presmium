"""JupyterHub for Presmium Cloud: one complete Presmium Studio per user (deploy/cloud/studio).

JupyterHub owns sign-in to Studio (through the same Keycloak realm as the console), starting and stopping each
user's container, routing <base>user/<name>/ to it and stopping idle ones. The console is a Hub service: with its token
it starts a user's server and reaches the cloud's control service in it (shares, copies, MCP).
"""
import json
import os
import re
from urllib.parse import urlsplit

env = os.environ
public = env['CLOUD_HUB_URL'].rstrip('/')
# The Hub's own origin, or a path below the console's origin when the cloud is served from one address (/studio/).
base_url = urlsplit(public).path.rstrip('/') + '/'
issuer = env['CLOUD_OIDC_ISSUER'].rstrip('/')
# The console: where authors start, follow and open their Studio. JupyterHub's own pages only lead there.
console = (env.get('CLOUD_PUBLIC_URL') or f'{urlsplit(public).scheme}://{urlsplit(public).netloc}').rstrip('/')
internal = (env.get('CLOUD_OIDC_ISSUER_INTERNAL_URL') or issuer).rstrip('/')

c.JupyterHub.base_url = base_url
c.JupyterHub.hub_ip = '0.0.0.0'
hub_service = env.get('CLOUD_HUB_SERVICE', 'hub')
c.JupyterHub.hub_connect_ip = hub_service
c.JupyterHub.db_url = 'sqlite:////srv/jupyterhub/data/jupyterhub.sqlite'
c.JupyterHub.cookie_secret_file = '/srv/jupyterhub/data/cookie_secret'
c.JupyterHub.redirect_to_server = True
# Presmium's pages (deploy/cloud/pages) replace every JupyterHub page an author can reach: starting, stopping and
# stopped servers, home, token, login and logout pass the author on to the console; errors say what happened in plain
# words. The administration page stays JupyterHub's, for operators.
c.JupyterHub.template_paths = ['/srv/jupyterhub/templates']
c.JupyterHub.template_vars = {'presmium_console': console}
c.JupyterHub.default_url = f'{base_url}hub/user-redirect/presmium'
# Restarting or upgrading the Hub leaves running Studios alone; the Hub finds them again from its database.
c.JupyterHub.cleanup_servers = False
c.JupyterHub.allow_named_servers = True
c.JupyterHub.named_server_limit_per_user = int(env.get('CLOUD_ENVIRONMENT_LIMIT', '3'))
idle_seconds = int(env.get('CLOUD_STUDIO_IDLE_SECONDS', '1800'))
# The Hub learns of activity from the proxy and from each server at this interval (default 300 s); it must be well
# below the idle timeout, or the culler stops a Studio that is in use.
activity_interval = max(30, min(300, idle_seconds // 4))
c.JupyterHub.last_activity_interval = activity_interval

# Document profiles select only operator-defined images and limits. Named environments have their own volumes.
profiles = json.loads(env.get('CLOUD_ENVIRONMENT_PROFILES') or json.dumps({
    'python': {'image': env.get('CLOUD_STUDIO_IMAGE', 'presmium-cloud-studio:0.1.0'), 'memory': '1G', 'cpus': 1},
}))
if not isinstance(profiles, dict) or any(not re.fullmatch(r'[a-z][a-z0-9-]{0,31}', key) or not isinstance(value, dict)
                                        or not isinstance(value.get('image'), str) or not value['image']
                                        for key, value in profiles.items()):
    raise ValueError('CLOUD_ENVIRONMENT_PROFILES must map profile names to image definitions')

# Sign-in: the user's OIDC subject is the Hub user name, as the console names the same user.
c.JupyterHub.authenticator_class = 'generic-oauth'
c.GenericOAuthenticator.client_id = env.get('CLOUD_HUB_CLIENT_ID', 'presmium-hub')
c.GenericOAuthenticator.client_secret = env['CLOUD_HUB_CLIENT_SECRET']
c.GenericOAuthenticator.oauth_callback_url = f'{public}/hub/oauth_callback'
c.GenericOAuthenticator.authorize_url = f'{issuer}/protocol/openid-connect/auth'
c.GenericOAuthenticator.token_url = f'{internal}/protocol/openid-connect/token'
c.GenericOAuthenticator.userdata_url = f'{internal}/protocol/openid-connect/userinfo'
c.GenericOAuthenticator.scope = ['openid', 'email', 'profile']
c.GenericOAuthenticator.username_claim = 'sub'
c.GenericOAuthenticator.login_service = 'Presmium'
c.GenericOAuthenticator.allow_all = True
c.GenericOAuthenticator.enable_auth_state = True
c.GenericOAuthenticator.auto_login = True
# Signing out of the console signs out of JupyterHub first (its cookie would otherwise open the previous author's
# Studio on a shared computer), then of Keycloak through the console.
c.GenericOAuthenticator.logout_redirect_url = f'{console}/api/auth/signed-out'
# The console starts a user's Studio for a copy or an MCP call before that user's first Studio visit; that user has
# no stored login yet, so the Hub must not demand a fresh one before spawning. The console has authenticated them.
c.GenericOAuthenticator.refresh_pre_spawn = False
c.GenericOAuthenticator.auth_refresh_age = 0

# One Studio server per user, with the files on its own volume.
instance = env.get('CLOUD_INSTANCE_ID', 'presmium-cloud')
kubernetes = env.get('CLOUD_SPAWNER') == 'kubernetes'
c.Spawner.cmd = ['jupyterhub-singleuser']
c.Spawner.mem_limit = env.get('CLOUD_STUDIO_MEMORY', '4G')
c.Spawner.cpu_limit = float(env.get('CLOUD_STUDIO_CPUS', '2'))
c.Spawner.http_timeout = 240
c.Spawner.start_timeout = 480 if kubernetes else 240
studio_environment = {
    'PRESMIUM_HUB_ORIGIN': f'{urlsplit(public).scheme}://{urlsplit(public).netloc}',
    'PRESMIUM_HUB_PROXY_URL': f'http://{hub_service}:8000' + base_url.rstrip('/'),
    'PRESMIUM_HUB_PROFILES': json.dumps(list(profiles)),
    'JUPYTERHUB_ACTIVITY_INTERVAL': str(activity_interval),
    'PRESMIUM_CONSOLE_URL': console,
}
# The Studio may start and reach this owner's environments; runtime kernels cannot manage other servers.
c.Spawner.server_token_scopes = lambda spawner: (
    ['users:activity!user', 'read:users:name!user', 'read:servers!user', 'servers!user', 'access:servers!user']
    if not spawner.name else ['users:activity!user', 'access:servers!server']
)
c.Spawner.environment = studio_environment
studio_image = env.get('CLOUD_STUDIO_IMAGE', 'presmium-cloud-studio:0.1.0')
if kubernetes:
    c.JupyterHub.spawner_class = 'kubespawner.KubeSpawner'
    c.ConfigurableHTTPProxy.should_start = False
    c.ConfigurableHTTPProxy.api_url = 'http://127.0.0.1:8001'
    # A volume driver can apply fsGroup permissions on mount. Harness requires an owner-only credentials file.
    c.KubeSpawner.cmd = [
        'sh', '-ec',
        'credentials=/work/state/presmium/studio/.credentials.yaml; '
        'if [ -f "$credentials" ]; then chmod 600 "$credentials"; fi; '
        'exec jupyterhub-singleuser "$@"',
        'presmium-singleuser',
    ]
    c.KubeSpawner.image = studio_image
    c.KubeSpawner.image_pull_secrets = json.loads(env.get('CLOUD_IMAGE_PULL_SECRETS', '[]'))
    # {user_server} includes the named environment and hashes truncated identifiers.
    c.KubeSpawner.pod_name_template = f'{instance}-{{user_server}}'
    c.KubeSpawner.pvc_name_template = f'{instance}-{{user_server}}'
    c.KubeSpawner.extra_labels = {'app.kubernetes.io/instance': env['CLOUD_HELM_RELEASE']}
    c.KubeSpawner.storage_pvc_ensure = True
    c.KubeSpawner.delete_pvc = False
    c.KubeSpawner.storage_class = env.get('CLOUD_STORAGE_CLASS') or None
    c.KubeSpawner.storage_capacity = env['CLOUD_STUDIO_STORAGE']
    c.KubeSpawner.storage_access_modes = ['ReadWriteOnce']
    c.KubeSpawner.volumes = [
        {'name': 'work', 'persistentVolumeClaim': {'claimName': '{pvc_name}'}},
        {'name': 'tmp', 'emptyDir': {'sizeLimit': '1Gi'}},
    ]
    c.KubeSpawner.volume_mounts = [
        {'name': 'work', 'mountPath': '/work'}, {'name': 'tmp', 'mountPath': '/tmp'},
    ]
    c.KubeSpawner.uid = c.KubeSpawner.gid = c.KubeSpawner.fs_gid = 1000
    c.KubeSpawner.automount_service_account_token = False
    c.KubeSpawner.container_security_context = {
        'readOnlyRootFilesystem': True, 'allowPrivilegeEscalation': False,
        'capabilities': {'drop': ['ALL']},
    }
    c.KubeSpawner.pod_security_context = {
        'runAsNonRoot': True, 'fsGroupChangePolicy': 'OnRootMismatch', 'seccompProfile': {'type': 'RuntimeDefault'},
    }
    c.KubeSpawner.cpu_guarantee = float(env['CLOUD_STUDIO_CPU_REQUEST'])
    c.KubeSpawner.mem_guarantee = env['CLOUD_STUDIO_MEMORY_REQUEST']
else:
    c.JupyterHub.spawner_class = 'dockerspawner.DockerSpawner'
    c.DockerSpawner.image = studio_image
    c.DockerSpawner.network_name = env['CLOUD_STUDIOS_NETWORK']
    c.DockerSpawner.name_template = instance + '-studio-{username}{servername}'
    c.DockerSpawner.volumes = {instance + '-work-{username}': '/work'}
    c.DockerSpawner.remove = True
    c.DockerSpawner.extra_host_config = {
        'read_only': True,
        # Native addons (DeepSeek Harness's loader) are copied to /tmp and loaded from there: exec.
        'tmpfs': {'/tmp': 'rw,exec,nosuid,nodev,size=1g,mode=1777'},
        'cap_drop': ['ALL'],
        'security_opt': ['no-new-privileges:true'],
        'pids_limit': int(env.get('CLOUD_STUDIO_PIDS', '2048')),
    }


async def identity(spawner):
    if spawner.name:
        profile = profiles.get(spawner.name[4:]) if spawner.name.startswith('env-') else None
        if profile is None or spawner.user_options:
            raise ValueError('The requested environment profile is unavailable')
        spawner.image = profile['image']
        spawner.mem_limit = profile.get('memory', '1G')
        spawner.cpu_limit = float(profile.get('cpus', 1))
        if kubernetes:
            spawner.cpu_guarantee = min(spawner.cpu_limit, float(env['CLOUD_STUDIO_CPU_REQUEST']))
            # Named runtimes may have lower limits than the default Studio request.
            spawner.mem_guarantee = min(spawner.mem_limit, spawner.mem_guarantee)
        else:
            spawner.volumes = {instance + '-runtime-{username}-{servername}': '/work'}
        spawner.environment = {'PRESMIUM_RUNTIME_ONLY': '1', 'JUPYTERHUB_ACTIVITY_INTERVAL': str(activity_interval)}
        return
    # The author's name and email for the workspace's git commits: from their sign-in to JupyterHub, or, when the console
    # starts the Studio before the author's first visit, as the console passes them.
    state = await spawner.user.get_auth_state() or {}
    user = state.get('oauth_user') or {}
    if not user and isinstance(spawner.user_options, dict):
        user = {key: spawner.user_options[key] for key in ('name', 'email') if isinstance(spawner.user_options.get(key), str)}
    spawner.environment['PRESMIUM_USER_NAME'] = str(user.get('name') or user.get('preferred_username') or spawner.user.name)[:200]
    if user.get('email'):
        spawner.environment['PRESMIUM_USER_EMAIL'] = str(user['email'])[:200]

c.Spawner.pre_spawn_hook = identity

# Idle Studios stop, and idle named environments (env-*) are stopped and removed; every volume stays.
idle_culler = {
    'name': 'idle-culler',
    'command': ['python3', '-m', 'jupyterhub_idle_culler', f'--timeout={idle_seconds}', '--remove-named-servers=True'],
}
if kubernetes:
    # The Service does not publish endpoints until the Hub Pod is ready.
    idle_culler['environment'] = {'JUPYTERHUB_API_URL': f'http://127.0.0.1:8081{base_url}hub/api'}
c.JupyterHub.services = [
    idle_culler,
    {'name': 'presmium-console', 'api_token': env['CLOUD_HUB_API_TOKEN']},
]
c.JupyterHub.load_roles = [
    {'name': 'idle-culler', 'scopes': ['list:users', 'read:users:activity', 'read:servers', 'delete:servers'], 'services': ['idle-culler']},
    {'name': 'presmium-console', 'scopes': ['admin:users', 'admin:servers', 'access:servers'], 'services': ['presmium-console']},
]
