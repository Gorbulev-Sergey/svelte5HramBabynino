<script lang="ts">
	import BreadCrumb from '#lib/components/BreadCrumb.svelte';
	import Container from '#lib/components/Container.svelte';
	import Maket from '#lib/components/Maket/Maket.svelte';
	import PageTitle from '#lib/components/PageTitle.svelte';
	import type { IContacts } from '#lib/models/Contacts.js';

	let { data } = $props();
	let contacts = $derived<IContacts>(data.contacts);
	let title = 'Контакты';
	let description = 'Контактная информация: телефоны, whatsapp, адрес храма';
	let keywords = $derived(`бабынино, храм, ${title}, храм бабынино`);
</script>

<Maket {data}>
	{#snippet breadCrumb()}
		<BreadCrumb routes={[{ title: 'Контакты', url: 'contacts' }]} />
	{/snippet}
	{#snippet sub()}
		<div class="d-flex align-items-center justify-content-between">
			<b class="ps-2 my-0 great-vibes-regular">Контактная информация </b>
			<div class="d-flex align-items-center gap-1">
				<small>cмотрите нас в:</small>
				{#each contacts.socialNetworks as item}
					<a
						class="btn btn-sm rounded-3 p-1"
						style="width: 2.3em; height:2.3em"
						href={item.url}
						target="_blank"
						title={item.title}
					>
						{@html item.icon}
					</a>
				{/each}
			</div>
		</div>
	{/snippet}
	<Container>
		<!-- <PageTitle {title} {description} {keywords} _class="mb-3 mx-2" /> -->
		{#if contacts}
			<div class="bg-2 bg-opacity-50 rounded-3 p-3">
				<div class="row row-cols-1 md:row-cols-4 g-6">
					<div class="md:col-6">
						<div class="p-4 w-100 h-100">
							<h5>Расписание работы храма:</h5>
							{#each contacts.scheduleOfWork as item}
								<div class="d-flex justify-content-between align-items-center mb-1">
									{item.day}
									<div class="badge">{item.time}</div>
								</div>
							{/each}
						</div>
					</div>
					<div class="md:col-5">
						<div class="p-4 w-100 h-100">
							<h5>Контактные телефоны:</h5>
							{#each contacts.phones as item}
								<div class="d-flex justify-content-between align-items-center mb-1">
									{item.title}
									<div class="d-flex align-items-center gap-1">
										{#if item.max && item.max != ''}
											<a
												class="badge bg-primary text-decoration-none p-0"
												href="https://max.ru/{item.max}"
												target="_blank"
												style="width: 1.7em; height: 1.7em;"
												title="Max"
											>
												<img src={'/max.svg'} alt="" />
											</a>
										{/if}
										<a
											class="badge bg-dark text-light"
											style="text-decoration: none;"
											href="tel:{item.phone}"
										>
											{item.phone}
										</a>
									</div>
								</div>
							{/each}
						</div>
					</div>
					<div class="md:col-1">
						<div class="p-4 w-100 h-100">
							<h5>Соцсети:</h5>
							<div class="d-flex align-items-center gap-1">
								{#each contacts.socialNetworks as item}
									<a
										class="btn btn-sm rounded-3 p-1"
										style="width: 2.3em; height:2.3em"
										href={item.url}
										target="_blank"
										title={item.title}
									>
										{@html item.icon}
									</a>
								{/each}
							</div>
						</div>
					</div>
				</div>
				<div class="row">
					<div class="col">
						<div class="d-flex align-items-center gap-2 p-4">
							<h5 class="my-0">Адрес храма:</h5>
							<p class="my-0">{contacts.address.title}</p>
						</div>
					</div>
				</div>
			</div>
		{/if}
	</Container>
	{#snippet banner()}
		<div class="w-100 position-relative" style="overflow:hidden; height:400px">
			<iframe
				title="карта"
				src={contacts.address.yandexMapsUrl.replace(
					'https://yandex.ru/maps/',
					'https://yandex.ru/map-widget/v1/'
				)}
				width="100%"
				height="100%"
				frameborder="1"
				allowfullscreen={true}
			></iframe>
		</div>
	{/snippet}
</Maket>
