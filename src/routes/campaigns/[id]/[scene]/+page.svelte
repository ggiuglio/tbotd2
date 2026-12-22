<script lang="ts">
	import { page } from '$app/state';
	import SceneIntro from '$lib/campaign/SceneIntro.svelte';
</script>

<SceneIntro campaign={page.params.id ?? ''} scene={page.params.scene ?? ''} />
