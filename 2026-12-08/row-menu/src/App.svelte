<script lang="ts">
  import RowMenu from "./RowMenu.svelte";

  const files = ["report.pdf", "budget.xlsx", "notes.md"];
  let last = $state("none yet");
</script>

<main>
  <h1>Files</h1>
  <!-- overflow: auto is what clips the menu on the last row -->
  <div class="table-wrap">
    <table>
      <tbody>
        {#each files as file}
          <tr>
            <td>{file}</td>
            <td class="end"><RowMenu label={file} onaction={(a) => (last = `${a} ${file}`)} /></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <p>Last action: <output>{last}</output></p>
</main>

<style>
  main { font-family: system-ui, sans-serif; max-width: 32rem; margin: 2rem auto; }
  .table-wrap { overflow: auto; border: 1px solid #ddd; border-radius: 6px; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 8px 12px; border-top: 1px solid #eee; }
  .end { text-align: right; }
</style>
