export async function testSignedMediaUrlCors(signedUrl: string) {
  let response: Response;
  try {
    response = await fetch(signedUrl, {
      cache: "no-store",
      credentials: "omit",
      headers: { Range: "bytes=0-0" },
      mode: "cors",
      referrerPolicy: "no-referrer",
    });
  } catch {
    throw new Error(
      "브라우저가 서명된 URL을 읽지 못했습니다. 버킷의 CORS 정책에 이 Langfuse 주소가 있는지 확인하세요.",
    );
  }

  try {
    if (!response.ok) {
      throw new Error(
        `브라우저 요청이 HTTP ${response.status}을(를) 돌려주었습니다. 버킷의 CORS 정책과 파일 접근 권한을 확인하세요.`,
      );
    }
  } finally {
    await response.body?.cancel();
  }
}
