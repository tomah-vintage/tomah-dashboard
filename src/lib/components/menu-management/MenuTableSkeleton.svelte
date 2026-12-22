<div class="overflow-x-auto">
	<table class="w-full text-sm text-left text-ink-muted">
		<thead class="text-[13px] text-ink-muted uppercase bg-sunken">
			<tr>
				<th scope="col" class="p-4">
					<div class="w-4 h-4 bg-sunken rounded animate-pulse"></div>
				</th>
				<th scope="col" class="px-6 py-3">
					<div class="w-16 h-4 bg-sunken rounded animate-pulse"></div>
				</th>
				<th scope="col" class="px-6 py-3">
					<div class="w-12 h-4 bg-sunken rounded animate-pulse"></div>
				</th>
				<th scope="col" class="px-6 py-3">
					<div class="w-16 h-4 bg-sunken rounded animate-pulse"></div>
				</th>
				<th scope="col" class="px-6 py-3">
					<div class="w-12 h-4 bg-sunken rounded animate-pulse"></div>
				</th>
				<th scope="col" class="px-6 py-3">
					<div class="w-14 h-4 bg-sunken rounded animate-pulse"></div>
				</th>
				<th scope="col" class="px-6 py-3">
					<div class="w-12 h-4 bg-sunken rounded animate-pulse"></div>
				</th>
			</tr>
		</thead>
		<tbody>
			{#each Array(5) as _}
				<tr class="bg-surface border-b">
					<td class="w-4 p-4">
						<div class="w-4 h-4 bg-sunken rounded animate-pulse"></div>
					</td>
					<th scope="row" class="px-6 py-4">
						<div class="w-32 h-4 bg-sunken rounded animate-pulse"></div>
					</th>
					<td class="px-6 py-4">
						<div class="w-10 h-10 bg-sunken rounded-md animate-pulse"></div>
					</td>
					<td class="px-6 py-4">
						<div class="flex gap-2">
							<div class="w-16 h-6 bg-sunken rounded-full animate-pulse"></div>
							<div class="w-12 h-6 bg-sunken rounded-full animate-pulse"></div>
						</div>
					</td>
					<td class="px-6 py-4">
						<div class="w-20 h-4 bg-sunken rounded animate-pulse"></div>
					</td>
					<td class="px-6 py-4">
						<div class="w-16 h-6 bg-sunken rounded-full animate-pulse"></div>
					</td>
					<td class="px-6 py-4">
						<div class="w-8 h-8 bg-sunken rounded-full animate-pulse"></div>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>