<script lang="ts">
	import {
		abilityModifier,
		armorClassBreakdown,
		attacks,
		type Attack,
		type Attacks
	} from '$lib/rules/characters';
	import { opportunityAttacksPerRound, weaponReach } from '$lib/rules/combat';
	import { FEATS, featSkillBonus } from '$lib/rules/feats';
	import {
		SPELLS,
		spellAreaLabel,
		spellEffectLabel,
		spellDC,
		spellLevelLabel,
		spellSaveLabel,
		spellUsed
	} from '$lib/rules/spells';
	import {
		FIRST_LEVEL_SKILL_POINTS,
		SKILLS,
		skillBonus,
		skillPoints,
		spentSkillPoints
	} from '$lib/rules/skills';
	import type { Ability, Character, Skill } from '$lib/engine/types';

	let { character }: { character: Character } = $props();

	const ABILITIES: { key: Ability; label: string; name: string }[] = [
		{ key: 'str', label: 'STR', name: 'Strength' },
		{ key: 'dex', label: 'DEX', name: 'Dexterity' },
		{ key: 'con', label: 'CON', name: 'Constitution' },
		{ key: 'int', label: 'INT', name: 'Intelligence' },
		{ key: 'wis', label: 'WIS', name: 'Wisdom' },
		{ key: 'cha', label: 'CHA', name: 'Charisma' }
	];

	const HANDS: { key: keyof Attacks; label: string }[] = [
		{ key: 'rightHand', label: 'right hand' },
		{ key: 'leftHand', label: 'left hand' },
		{ key: 'twoHands', label: 'two hands' }
	];

	// One part of a calculation: its value as written in the sum, what it is, and a remark if any
	type Term = { value: string; label: string; note?: string };

	// Level, race, class and gender, leaving out what the character does not have
	let identity = $derived(
		[`Level ${character.level}`, character.race, character.class, character.gender].filter(Boolean)
	);

	let ac = $derived(armorClassBreakdown(character));

	let armorTerms = $derived.by((): Term[] => {
		const limited = ac.dexLimit !== undefined && ac.armor;
		return [
			{ value: `${ac.base}`, label: 'Base' },
			{
				value: `${ac.dex}`,
				label: 'Dexterity',
				note: limited ? `limited by ${ac.armor?.item.name}` : undefined
			},
			...(ac.armor ? [{ value: `${ac.armor.bonus}`, label: ac.armor.item.name }] : []),
			...ac.items.map(({ item, bonus }) => ({ value: `${bonus}`, label: item.name }))
		];
	});

	// Only the hands that can attack
	let weaponAttacks = $derived.by(() => {
		const all = attacks(character);
		return HANDS.flatMap(({ key, label }) => {
			const attack = all[key];
			return attack ? [{ attack, hand: label }] : [];
		});
	});

	function signed(value: number): string {
		return value >= 0 ? `+${value}` : `${value}`;
	}

	function abilityName(ability: Ability): string {
		return ABILITIES.find(({ key }) => key === ability)!.name;
	}

	// What the ability adds to the attack and to the damage
	function abilityTerm({ weapon, ability, abilityBonus }: Attack): Term {
		const multiplied = weapon.type === 'twoHandedWeapon' && !weapon.ranged && abilityBonus > 0;
		return {
			value: `${abilityBonus}`,
			label: abilityName(ability),
			note: multiplied ? '×1.5 two-handed' : undefined
		};
	}

	// Always the same three parts, even at 0: ability, weapon, misc
	function attackTerms(attack: Attack): Term[] {
		return [
			abilityTerm(attack),
			{ value: `${attack.weapon.attackBonus ?? 0}`, label: 'Weapon' },
			{ value: `${attack.miscBonus}`, label: 'Misc' }
		];
	}

	function dice({ weapon }: Attack): string | undefined {
		return weapon.damage && `${weapon.damage.count}d${weapon.damage.sides}`;
	}

	// The weapon part is its dice with its own damage bonus, e.g. 1d8+2 for a magic blade
	function damageTerms(attack: Attack): Term[] {
		const rolled = dice(attack);
		const bonus = attack.weapon.damageBonus ?? 0;
		const weapon = rolled ? `${rolled}${bonus ? signed(bonus) : ''}` : `${bonus}`;
		return [
			{ value: weapon, label: 'Weapon' },
			abilityTerm(attack),
			{ value: `${attack.miscDamageBonus}`, label: 'Misc' }
		];
	}

	// e.g. 1d8+4, 1d4-1, 1d6
	function damageTotal(attack: Attack): string {
		const rolled = dice(attack);
		if (!rolled) return signed(attack.damageBonus);
		return attack.damageBonus ? `${rolled}${signed(attack.damageBonus)}` : rolled;
	}

	// Always the same three parts, even at 0: ability, points, and misc for what the feats add
	function skillTerms(skill: Skill): Term[] {
		const { ability } = SKILLS.find(({ key }) => key === skill)!;
		return [
			{ value: `${abilityModifier(character.abilities[ability])}`, label: abilityName(ability) },
			{ value: `${skillPoints(character, skill)}`, label: 'Points' },
			{ value: `${featSkillBonus(character, skill)}`, label: 'Misc' }
		];
	}

	// A minus sign replaces the plus in front of a negative term
	function operator(term: Term): string {
		return term.value.startsWith('-') ? '−' : '+';
	}

	function unsigned(term: Term): string {
		return term.value.replace(/^-/, '');
	}
</script>

<!-- A calculation in one row: the parts, then the total they add up to -->
{#snippet calculation(name: string, total: string, terms: Term[], wide = false)}
	<div class="calc">
		<span class="calc-name" class:wide>{name}</span>
		{#each terms as term, i}
			{#if i > 0 || operator(term) === '−'}
				<span class="opacity-50">{operator(term)}</span>
			{/if}
			<span class="whitespace-nowrap">
				<span class="font-bold">{unsigned(term)}</span>
				<span class="text-xs opacity-70">{term.label}</span>
				{#if term.note}
					<span class="text-xs opacity-50">({term.note})</span>
				{/if}
			</span>
		{/each}
		<span class="opacity-50">=</span>
		<span class="calc-total">{total}</span>
	</div>
{/snippet}

<div class="space-y-4 text-sm">
	<div>
		<div class="text-2xl font-bold leading-tight">{character.name}</div>
		<div class="capitalize opacity-70">{identity.join(' · ')}</div>
	</div>

	<dl class="grid grid-cols-4 gap-2 text-center">
		<div class="stat">
			<dt>HP</dt>
			<dd>{character.hp.current}/{character.hp.max}</dd>
		</div>
		<div class="stat">
			<dt>AC</dt>
			<dd>{ac.total}</dd>
		</div>
		<div class="stat">
			<dt>Size</dt>
			<dd class="capitalize">{character.size}</dd>
		</div>
		<div class="stat">
			<dt>Movement</dt>
			<dd>{character.baseMovement} m</dd>
		</div>
	</dl>

	<dl class="grid grid-cols-6 gap-2 text-center">
		{#each ABILITIES as { key, label }}
			<div class="stat">
				<dt>{label}</dt>
				<dd>{signed(abilityModifier(character.abilities[key]))}</dd>
				<div class="text-xs opacity-70">{character.abilities[key]}</div>
			</div>
		{/each}
	</dl>

	<section>
		<h3>Armor class</h3>
		{@render calculation('AC', `${ac.total}`, armorTerms)}
	</section>

	<section>
		<h3>Attacks</h3>
		<div class="space-y-2">
			{#each weaponAttacks as { attack, hand }}
				<div>
					<div>
						<span class="font-bold">{attack.weapon.name}</span>
						<span class="text-xs opacity-60">
							{hand} · {attack.weapon.ranged ? 'ranged' : `melee ${weaponReach(attack.weapon)} m`}
						</span>
					</div>
					{@render calculation('Attack', signed(attack.bonus), attackTerms(attack))}
					{@render calculation('Damage', damageTotal(attack), damageTerms(attack))}
				</div>
			{:else}
				<div class="opacity-40">No weapon</div>
			{/each}
			<div class="total flex justify-between gap-4 pt-1">
				<span>Opportunity attacks <span class="text-xs opacity-60">per round</span></span>
				<span class="font-bold">{opportunityAttacksPerRound(character)}</span>
			</div>
		</div>
	</section>

	<section>
		<h3>
			Skills
			<span class="text-xs font-normal opacity-60">
				{spentSkillPoints(character)} of {FIRST_LEVEL_SKILL_POINTS} points spent
			</span>
		</h3>
		{#each SKILLS as { key, name }}
			{@render calculation(name, signed(skillBonus(character, key)), skillTerms(key), true)}
		{/each}
	</section>

	{#if character.spells?.length}
		<section>
			<h3>Spells</h3>
			<ul class="space-y-1">
				{#each character.spells as spell}
					<li>
						<span class="font-bold">{SPELLS[spell].name}</span>
						<span class="text-xs opacity-70">
							{spellLevelLabel(spell) ? `${spellLevelLabel(spell)} · ` : ''}{spellAreaLabel(spell)} ·
							{spellSaveLabel(spell)}{SPELLS[spell].save ? ` (DC ${spellDC(character, spell)})` : ''} ·
							{spellEffectLabel(spell)}
							{character.prepared && !character.prepared.includes(spell)
								? '· not prepared'
								: spellUsed(character, spell)
									? '· already cast'
									: ''}
						</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if character.feats?.length}
		<section>
			<h3>Feats</h3>
			<ul class="space-y-1">
				{#each character.feats as feat}
					<li>
						<span class="font-bold">{FEATS[feat].name}</span>
						<span class="text-xs opacity-70">{FEATS[feat].description}</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</div>

<style>
	.stat {
		border: 2px solid rgba(43, 43, 58, 0.6);
		border-radius: 14px 5px 12px 6px / 6px 12px 5px 14px;
		padding: 3px 4px;
	}

	.total {
		border-top: 2px solid rgba(43, 43, 58, 0.6);
	}

	h3 {
		margin-bottom: 0.25rem;
		font-size: 1.05rem;
		font-weight: 700;
	}

	.calc {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 0.4rem;
	}

	.calc-name {
		min-width: 3.5rem;
		font-size: 0.75rem;
		font-weight: 700;
		opacity: 0.7;
	}

	.calc-name.wide {
		min-width: 6.5rem;
	}

	.calc-total {
		font-size: 1.1rem;
		font-weight: 700;
	}

	dt {
		font-size: 0.7rem;
		font-weight: 700;
		opacity: 0.7;
	}

	dd {
		font-size: 1.1rem;
		font-weight: 700;
		line-height: 1.2;
	}
</style>
