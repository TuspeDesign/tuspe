<script lang="ts">
  import {onMount} from 'svelte'
  import {Button, Checkbox, Select} from '@tuspe/components'

  const description = 'Diceware password generator built with Svelte. Create secure, memorable passphrases from dice rolls, entirely in your browser for privacy.'

  const langs = [
      {
        file: 'beale.wordlist.asc',
        name: 'English'
      },
      {
        file: 'noppaware.txt',
        name: 'Finnish'
      }
    ],
    numberOfGroups = [4, 5, 6, 7, 8, 9, 10],
    title = 'Diceware Password Generator'

  const langValues = langs.map((item, index) => ({name: item.name, value: index})),
    groupValues = numberOfGroups.map(item => ({name: String(item), value: item}))

  let groupNumber = $state(5),
    langIndex = $state(1),
    password = $state(''),
    special = $state(false),
    wordMap = $state<Record<string, string>>({})

  const separators = [' ', '!', '?', '.', '-', '_', '&', '#', '%', '+']

  const changeFile = async () => {
    let lang = langs[langIndex]
    if (!lang) {
      lang = langs[0]
    }
    const list = await fetch(`/dice/${lang!.file}`).then(r => r.text())
    // Convert "12345 word" into a lookup map
    const map: Record<string, string> = {}
    list.split('\n').forEach(line => {
      const [key, word] = line.trim().split(/\s+/)
      if (key && word) map[key] = word
    })

    wordMap = map
  }

  onMount(() => {
    changeFile()
  })

  // Roll a 5-digit dice key (each digit 1–6)
  const rollDiceKey = () => {
    let key = ''
    for (let i = 0; i < 5; i++) {
      key += Math.floor(Math.random() * 6) + 1
    }
    return key
  }

  const generate = () => {
    const words: string[] = [],
      usedKeys = new Set<string>()

    while (words.length < groupNumber) {
      const key = rollDiceKey()

      // ensure unique dice roll
      if (usedKeys.has(key)) continue

      const word = wordMap[key]
      if (!word) continue

      usedKeys.add(key)
      words.push(word)
    }

    // Join with random separators
    password = special ? words.map((w, i) => (i === 0 ? w : separators[Math.floor(Math.random() * separators.length)] + w)).join('') : words.join(' ')
  }
</script>

<svelte:head>
  <title>{title} | Tuspe Design</title>
  <meta name="description" property="og:description" content={description} />
</svelte:head>

<div id="diceware" class="mx-auto my-10 max-w-screen-md px-6">
  <h1 class="mb-6 text-center">Diceware</h1>

  <div id="dice-summary" class="text-left">
    <p><a href="https://theworld.com/~reinhold/diceware.html" class="external">Diceware</a> is a method for generating cryptographically secure, memorable passphrases by randomly selecting words from a list of 7776 entries using a six-sided die. Using six or more words produces an enormous number of possible combinations (7776^n), making the passphrase highly resistant to brute-force attacks and suitable for high-security use.</p>
    <p>Passwords are generated within your browser and do not leave it.</p>
  </div>

  <div id="dice-controls" class="mt-10 grid justify-center gap-4">
    <div class="flex items-end gap-4">
      <Select bind:value={langIndex} onchange={changeFile} id="lang" label="Language" outerClass="text-norm" values={langValues} />

      <Select bind:value={groupNumber} id="dice-groups" label="Words" outerClass="text-norm" values={groupValues} />

      <Button onclick={generate} color="black" colorBg="primary" type="submit">Generate</Button>
    </div>

    <div class="flex justify-center">
      <Checkbox bind:checked={special} id="dice-special" outerClass="text-norm">Use special characters</Checkbox>
    </div>
  </div>

  {#if password}
    <div class="mt-10 text-center">
      <span class="text-lg uppercase">Your password</span>
      <span id="dice-password" class="my-4 block text-2xl font-bold">{password}</span>
      <small>({password.length} characters)</small>
    </div>
  {/if}
</div>

<style scoped>
  /* @tuspe/components' Select icon has no intrinsic size, so background-size: auto
     resolves to `contain` and blows the arrow up to the full select height. */
  :global(#dice-controls select) {
    background-position: right 5px center;
    background-size: 15px 40px;
    padding-right: 2rem;
  }
</style>
