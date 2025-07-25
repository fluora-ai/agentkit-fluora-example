import { createAgent } from './agent/createAgent'
import * as readline from 'readline'
import { HumanMessage } from '@langchain/core/messages'

async function main() {
  try {
    const { agent, config } = await createAgent()
    console.log('Agent created successfully!')

    console.log('Starting chat session...')

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: false
    })

    const question = (prompt: string): Promise<string> =>
      new Promise((resolve) => rl.question(prompt, resolve))

    while (true) {
      const userInput = await question('\nPrompt: ')

      if (userInput.toLowerCase() === 'exit') {
        break
      }

      try {
        const stream = await agent.stream(
          { messages: [new HumanMessage(userInput)] },
          config
        )

        for await (const chunk of stream) {
          if ('agent' in chunk) {
            console.log(chunk.agent.messages[0].content)
          } else if ('tools' in chunk) {
            console.log(chunk.tools.messages[0].content)
          }
          console.log('-------------------')
        }
      } catch (error) {
        console.error('Error processing message:', error)
      }
    }

    rl.close()
    console.log('Chat session ended.')
  } catch (error) {
    console.error('Failed to create agent:', error)
  }
}

main()
