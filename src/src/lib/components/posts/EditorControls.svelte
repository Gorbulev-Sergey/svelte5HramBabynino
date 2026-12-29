<script lang="ts">
	interface IProps {
		code?: string;
		_class?: string;
		codeOnClick?: () => void;
		onCodeFormated?: (v: string) => void;
	}

	let isCodeShow = $state(false);
	let {
		code = $bindable(''),
		_class = '',
		codeOnClick = () => {},
		onCodeFormated = (v) => (v = code)
	}: IProps = $props();

	function formatCode(v: string) {
		let tab = '\t';
		let result = '';
		let indent = '';

		v.split(/>\s*</).forEach((/** @type {string} */ e) => {
			if (e.match(/^\/\w/)) {
				indent = indent.substring(tab.length);
			}
			result += indent + '<' + e + '>\r\n';
			if (e.match(/^<?\w[^>]*[^\/]$/) && !e.startsWith('input')) {
				indent += tab;
			}
		});

		onCodeFormated(result.substring(1, result.length - 3));
	}
</script>

<div class="d-flex align-items-center gap-1 {_class}">
	{#if !isCodeShow}
		<!--Отменить, Повторить-->
		<div class="d-flex align-items-center">
			<button
				class="btn-icon btn-sm rounded-0 rounded-start-3"
				title="Отменить"
				onclick={() => document.execCommand('undo')}
			>
				<i class="bi bi-arrow-counterclockwise"></i>
			</button>
			<button
				class="btn-icon btn-sm rounded-0 rounded-end-3"
				title="Повторить"
				onclick={() => document.execCommand('redo')}
			>
				<i class="bi bi-arrow-clockwise"></i>
			</button>
		</div>
		<!--Стили-->
		<div>
			<button class="btn btn-sm rounded-3" data-bs-toggle="menu" title="Стиль текста">
				Обычный<i class="bi bi-chevron-down"></i>
			</button>
			<div class="menu rounded-3 border-0">
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('formatBlock', false, 'P')}
				>
					Обычный
				</button>
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('formatBlock', false, 'H1')}
				>
					<h1>Заголовок 1</h1>
				</button>
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('formatBlock', false, 'H2')}
				>
					<h2>Заголовок 2</h2>
				</button>
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('formatBlock', false, 'H3')}
				>
					<h3>Заголовок 3</h3>
				</button>
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('formatBlock', false, 'H4')}
				>
					<h4>Заголовок 4</h4>
				</button>
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('formatBlock', false, 'H5')}
				>
					<h5>Заголовок 5</h5>
				</button>
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('formatBlock', false, 'H6')}
				>
					<h6>Заголовок 6</h6>
				</button>
			</div>
		</div>
		<!--Названия шрифтов-->
		<div class="">
			<button class="btn btn-sm rounded-3" data-bs-toggle="menu" title="Название шрифта">
				Segoe UI<i class="bi bi-chevron-down"></i>
			</button>
			<div class="menu rounded-3 border-0">
				<button
					class="menu-item rounded-3"
					style="font-family:Arial"
					onclick={() => document.execCommand('fontName', false, 'Arial')}
				>
					Arial
				</button>
				<button
					class="menu-item rounded-3"
					style="font-family:Consolas"
					onclick={() => document.execCommand('fontName', false, 'Consolas')}
				>
					Consolas
				</button>
				<button
					class="menu-item rounded-3"
					style="font-family:'Roboto'"
					onclick={() => document.execCommand('fontName', false, 'Roboto')}
				>
					Roboto
				</button>
				<button
					class="menu-item rounded-3"
					style="font-family:'Segoe UI'"
					onclick={() => document.execCommand('fontName', false, 'Segoe UI')}
				>
					Segoe UI
				</button>
				<button
					class="menu-item rounded-3"
					style="font-family:'Times New Roman'"
					onclick={() => document.execCommand('fontName', false, 'Times New Roman')}
				>
					Times N.R.
				</button>
			</div>
		</div>
		<!--Размер шрифтов-->
		<div class="">
			<button class="btn btn-sm rounded-3" data-bs-toggle="menu" title="Размер шрифта">
				14 pt<i class="bi bi-chevron-down"></i>
			</button>
			<div class="menu rounded-3 border-0">
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('fontSize', false, 1)}
				>
					10 pt
				</button>
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('fontSize', false, 2)}
				>
					12 pt
				</button>
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('fontSize', false, 3)}
				>
					14 pt
				</button>
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('fontSize', false, 4)}
				>
					16 pt
				</button>
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('fontSize', false, 5)}
				>
					18 pt
				</button>
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('fontSize', false, 6)}
				>
					22 pt
				</button>
				<button
					class="menu-item rounded-3"
					onclick={() => document.execCommand('fontSize', false, 7)}
				>
					24 pt
				</button>
			</div>
		</div>
		<!--Жирный, курсив, подчёркнутый-->
		<div class="d-flex align-items-center">
			<button
				class="btn-icon btn-sm rounded-0 rounded-start-3"
				title="Жирный"
				onclick={() => document.execCommand('bold')}
			>
				<i class="bi bi-type-bold"></i>
			</button>
			<button
				class="btn-icon btn-sm rounded-0"
				title="Курсив"
				onclick={() => document.execCommand('italic')}
			>
				<i class="bi bi-type-italic"></i>
			</button>
			<button
				class="btn-icon btn-sm rounded-0 rounded-end-3"
				title="Подчёркнутый"
				onclick={() => document.execCommand('underline')}
			>
				<i class="bi bi-type-underline"></i>
			</button>
		</div>
		<!--Выравнивание текста-->
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<div class="btn-group btn-group-sm">
			<label
				class="btn-check btn-outline rounded-start-3"
				onclick={() => document.execCommand('justifyLeft')}
			>
				<input type="radio" name="btnRadio" autocomplete="off" checked />
				<i class="bi bi-text-left"></i>
			</label>

			<label class="btn-check btn-outline" onclick={() => document.execCommand('justifyCenter')}>
				<input type="radio" name="btnRadio" autocomplete="off" />
				<i class="bi bi-text-center"></i>
			</label>
			<label class="btn-check btn-outline" onclick={() => document.execCommand('justifyRight')}>
				<input type="radio" name="btnRadio" autocomplete="off" />
				<i class="bi bi-text-right"></i>
			</label>
			<label
				class="btn-check btn-outline rounded-end-3"
				onclick={() => document.execCommand('justifyFull')}
			>
				<input type="radio" name="btnRadio" autocomplete="off" />
				<i class="bi bi-justify"></i>
			</label>
		</div>
		<!--Списки-->
		<div class="d-flex align-items-center">
			<button
				title=""
				class="btn-icon btn-sm rounded-0 rounded-start-3"
				onclick={() => document.execCommand('insertOrderedList')}
			>
				<i class="bi bi-list-ol"></i>
			</button>
			<button
				title=""
				class="btn-icon btn-sm rounded-0 rounded-end-3"
				onclick={() => document.execCommand('insertUnorderedList')}
			>
				<i class="bi bi-list-ul"></i>
			</button>
		</div>
	{/if}

	<button
		class="btn-icon btn-sm rounded-3"
		title={isCodeShow ? 'Скрыть код' : 'Показать код'}
		onclick={() => {
			codeOnClick();
			isCodeShow = !isCodeShow;
		}}
	>
		{#if isCodeShow}
			<i class="bi bi-fonts"></i>
		{:else}
			<i class="bi bi-code-slash"></i>
		{/if}
	</button>
	{#if isCodeShow}
		<button class="btn btn-sm rounded-3" onclick={() => formatCode(code)}>
			Форматировать код
		</button>
	{/if}
</div>
