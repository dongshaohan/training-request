<script lang="ts">
  import favicon from '$lib/assets/favicon.svg';
  import '../app.css';

  let { children } = $props();
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
  <title>LearnFlow | 学习培训申请</title>
  <meta name="description" content="企业学习培训申请与名额管理平台" />
</svelte:head>

{@render children()}
