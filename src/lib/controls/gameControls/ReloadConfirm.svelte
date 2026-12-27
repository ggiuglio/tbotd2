<script lang="ts">
	// Asks before the page is reloaded, which throws away the game being played unless it was saved: the level starts
	// again from its beginning. The keys that reload (F5, Ctrl or Cmd with R) are caught and answered with this dialog.
	// The browser's own reload button and closing the tab cannot be: for those the browser asks with a dialog of its own

	let asking = $state(false);
	// Set once the player has confirmed here, so the browser does not ask a second time
	let confirmed = false;

	function reload() {
		confirmed = true;
		window.location.reload();
	}

	$effect(() => {
		const keydown = (event: KeyboardEvent) => {
			if (asking && event.key === 'Escape') {
				asking = false;
				return;
			}
			const reloads = event.key === 'F5' || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'r');
			if (!reloads) return;
			event.preventDefault();
			asking = true;
		};
		const beforeUnload = (event: BeforeUnloadEvent) => {
			if (confirmed) return;
			event.preventDefault();
			// Older browsers want a value set
			event.returnValue = true;
		};
		window.addEventListener('keydown', keydown);
		window.addEventListener('beforeunload', beforeUnload);
		return () => {
			window.removeEventListener('keydown', keydown);
			window.removeEventListener('beforeunload', beforeUnload);
		};
	});
</script>

{#if asking}
	<div class="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#2b2b3a]/60 p-4">
		<div
			class="paper ink flex w-full max-w-md flex-col items-center gap-5 px-8 py-8 text-center"
			role="alertdialog"
			aria-modal="true"
			aria-labelledby="reload-title"
		>
			<h2 id="reload-title" class="text-3xl font-bold">Reload the page?</h2>
			<p class="text-lg">The level starts again from its beginning. What was not saved is lost.</p>
			<div class="flex gap-4">
				<!-- svelte-ignore a11y_autofocus -->
				<button class="choice" autofocus onclick={() => (asking = false)}>Keep playing</button>
				<button class="choice" onclick={reload}>Reload</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.choice {
		padding: 6px 22px;
		font-size: 1.2rem;
		font-weight: 700;
		border: 2px solid #2b2b3a;
		border-radius: 12px 6px 14px 5px / 6px 14px 5px 12px;
	}
	.choice:hover {
		background: rgba(31, 42, 92, 0.08);
	}
</style>
