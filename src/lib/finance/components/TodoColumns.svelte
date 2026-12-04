<script lang="ts">
  import { checkKinds } from "../checks";
</script>

<colgroup>
  <col class="w-20" />
  <col class="w-32" />
  <col />
  <col class="w-34" />
  <col class="w-24" />
  {#each checkKinds as check (check)}
    <col class="w-38" />
  {/each}
</colgroup>
