<script lang="ts">
	import { page } from '$app/state';
	import CampaignDetails from '$lib/campaign/CampaignDetails.svelte';
</script>

<CampaignDetails id={page.params.id ?? ''} />
