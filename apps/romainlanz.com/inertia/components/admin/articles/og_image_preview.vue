<script lang="ts" setup>
	import { computed, onBeforeUnmount, ref, watch } from 'vue';
	import { client } from '~/client';
	import { ogImageTitleLayout, wrapOgImageText } from '../../../../shared/og_image_text';

	const props = defineProps<{
		title: string;
		summary: string;
	}>();

	const titleTruncated = computed(() => wrapOgImageText(props.title, ogImageTitleLayout).truncated);

	const debouncedUrl = ref('');
	let timeout: ReturnType<typeof setTimeout> | undefined;

	const previewUrl = computed(() => {
		if (!props.title.trim() && !props.summary.trim()) {
			return '';
		}

		return client.urlFor('admin.og.preview', undefined, {
			qs: {
				title: props.title || 'Titre de l’article',
				subtitle: props.summary || 'Résumé de l’article',
			},
		});
	});

	watch(
		previewUrl,
		(url) => {
			clearTimeout(timeout);

			timeout = setTimeout(() => {
				debouncedUrl.value = url;
			}, 400);
		},
		{ immediate: true },
	);

	onBeforeUnmount(() => {
		clearTimeout(timeout);
	});
</script>

<template>
	<section class="flex flex-col gap-2">
		<h2 class="text-sm font-semibold text-slate-900">Aperçu OG</h2>
		<p v-if="titleTruncated" class="text-sm text-red-500">
			Le titre est coupé sur l’image. Renseigne un titre plus court dans « Titre de l’image OG ».
		</p>

		<div class="aspect-[1200/630] w-full max-w-md overflow-hidden rounded border border-slate-200 bg-slate-50">
			<img v-if="debouncedUrl" class="size-full object-cover" :src="debouncedUrl" alt="" />
		</div>
	</section>
</template>
