const LEETCODE_API = 'https://leetcode.com/graphql';

async function test() {
  const detailQuery = `
    query questionData($titleSlug: String!) {
      question(titleSlug: $titleSlug) {
        questionId
        title
        titleSlug
        content
        difficulty
        topicTags {
          name
        }
      }
    }
  `;

  console.log("Fetching details...");
  const detailRes = await fetch(LEETCODE_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: detailQuery,
      variables: { titleSlug: "add-two-numbers" }
    })
  });

  const text = await detailRes.text();
  console.log("Status:", detailRes.status);
  console.log("Response length:", text.length);
}

test();
