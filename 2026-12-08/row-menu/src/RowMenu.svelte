<script lang="ts">
  type Props = { label: string; onaction: (action: string) => void };
  let { label, onaction }: Props = $props();

  const actions = ["Rename", "Duplicate", "Delete"];
  let open = $state(false);
</script>

<!-- TODO: this hand-rolled menu is what you replace. -->
<div class="menu">
  <button type="button" aria-expanded={open} onclick={() => (open = !open)}>
    ⋯<span class="sr">Actions for {label}</span>
  </button>
  {#if open}
    <ul class="list">
      {#each actions as action}
        <li>
          <button
            type="button"
            onclick={() => {
              onaction(action);
              open = false;
            }}>{action}</button
          >
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .menu { position: relative; display: inline-block; }
  .list {
    position: absolute; right: 0; top: 100%; z-index: 10;
    margin: 0; padding: 4px; list-style: none; min-width: 9rem;
    background: white; border: 1px solid #ccc; border-radius: 6px;
    box-shadow: 0 6px 18px rgb(0 0 0 / 0.15);
  }
  .list button { width: 100%; text-align: left; border: 0; background: none; padding: 6px 10px; }
  .list button:hover { background: #eef; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
