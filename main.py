import os
from openai import OpenAI


def main() -> None:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError(
            "No se encontro OPENAI_API_KEY. Abre una nueva terminal y verifica la variable."
        )

    client = OpenAI(api_key=api_key)

    completion = client.chat.completions.create(
        model="gpt-5",
        messages=[
            {
                "role": "user",
                "content": "Write a one-sentence bedtime story about a unicorn.",
            }
        ],
    )

    print(completion.choices[0].message.content)


if __name__ == "__main__":
    main()

