<script lang="ts">
	// Inline busy indicator for buttons and small actions. Page/list loading uses q-skel instead.
	export let size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md';
	/** Old palette names map to tokens; `white` and the rest follow the text colour. */
	export let color: 'primary' | 'white' | 'blue' | 'indigo' | 'green' | 'red' | 'gray' = 'primary';
	export let className: string = '';

	const sizeClasses = {
		xs: 'w-4 h-4 border-2',
		sm: 'w-5 h-5 border-2',
		md: 'w-6 h-6 border-2',
		lg: 'w-8 h-8 border-2',
		xl: 'w-12 h-12 border-[3px]'
	};

	$: colorClass = color === 'primary' || color === 'gray' ? 'border-ink' : color === 'red' ? 'border-danger' : 'border-current';
</script>

<div
	class="animate-spin rounded-full border-t-transparent {sizeClasses[size]} {colorClass} {className}"
	role="status"
	aria-label="Ачааллаж байна"
></div>
