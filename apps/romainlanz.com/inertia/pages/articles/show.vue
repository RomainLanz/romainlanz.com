<script lang="ts" setup>
	import { Data } from '@generated/data';
	import { Head } from '@inertiajs/vue3';
	import Headline from '@rlanz/design-system/headline';
	import { computed } from 'vue';
	import { client } from '~/client';
	import ArticleContent from '~/components/articles/article_content.vue';

	const { vm } = defineProps<{
		vm: Data.Articles.ArticlePage;
		ogImageUrl: string;
	}>();

	const escapedSummary = computed(() => vm.article.summary.replaceAll('"', '&quot;'));

	function computeTagHref(slug: string) {
		return client.urlFor('articles.index', undefined, { qs: { tag: slug } });
	}
</script>

<template>
	<Head :title="vm.article.title">
		<meta name="description" :content="escapedSummary" />
		<meta name="author" content="Romain Lanz" />

		<meta property="og:title" :content="vm.article.title" />
		<meta property="og:description" :content="escapedSummary" />
		<meta property="og:image" :content="ogImageUrl" />
		<meta property="og:image:width" content="1200" />
		<meta property="og:image:height" content="630" />
		<meta property="og:image:alt" :content="vm.article.ogImageTitle" />

		<meta name="twitter:card" content="summary_large_image" />
		<meta property="twitter:domain" content="romainlanz.com" />
		<meta name="twitter:title" :content="vm.article.title" />
		<meta name="twitter:description" :content="escapedSummary" />
		<meta name="twitter:image" :content="ogImageUrl" />
		<meta name="twitter:image:alt" :content="vm.article.ogImageTitle" />
	</Head>

	<div class="mx-auto max-w-7xl px-4">
		<article :class="$style.article">
			<Headline
				:title="vm.article.title"
				:category="vm.category.illustrationName"
				:published-at="vm.article.publishedAtHuman"
				:published-at-datetime="vm.article.publishedAt"
				:reading-time="vm.article.readingTime"
				:tags="vm.article.tags.map((tag) => ({ ...tag, href: computeTagHref(tag.slug) }))"
			/>

			<ArticleContent :html="vm.article.content" />
		</article>
	</div>
</template>

<style module>
	.article {
		font-size: 1.125rem;
		line-height: 26px;
		margin-inline: auto;
		max-width: 80ch;
		margin-top: 7rem;

		& > header {
			margin-bottom: 5rem;
		}
	}
</style>
