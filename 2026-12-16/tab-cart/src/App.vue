<script setup lang="ts">
import { computed } from "vue";
import { useTabSync } from "./useTabSync";

interface CartItem {
  sku: string;
  qty: number;
}

const cart = useTabSync<CartItem[]>("tab-cart", []);

const catalog = ["apple", "bread", "cheese"];
const total = computed(() => cart.value.reduce((n, i) => n + i.qty, 0));

function add(sku: string) {
  const line = cart.value.find((i) => i.sku === sku);
  if (line) line.qty++;
  else cart.value.push({ sku, qty: 1 });
}

function clear() {
  cart.value = [];
}
</script>

<template>
  <main>
    <h1>Cart <span data-testid="total">({{ total }})</span></h1>
    <p>Open this page in two tabs and add items in one.</p>
    <div class="row">
      <button v-for="sku in catalog" :key="sku" @click="add(sku)">+ {{ sku }}</button>
      <button @click="clear">Clear</button>
    </div>
    <ul>
      <li v-for="i in cart" :key="i.sku">{{ i.sku }} × {{ i.qty }}</li>
    </ul>
  </main>
</template>

<style>
body { font-family: system-ui, sans-serif; margin: 2rem; }
.row { display: flex; gap: .5rem; margin-block: 1rem; }
</style>
