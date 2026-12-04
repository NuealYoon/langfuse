const builtInDashboardLabels: Record<string, string> = {
  "Langfuse Agent Dashboard": "Langfuse Agent 대시보드",
  "Langfuse Cost Dashboard": "Langfuse 비용 대시보드",
  "Langfuse Home": "Langfuse 홈",
  "Langfuse Latency Dashboard": "Langfuse 걸린 시간 대시보드",
  "Langfuse Usage Management": "Langfuse 사용량 관리",
  "Monitor agent tool usage: total tool calls, most-called tools, tool errors and latency, and observation type breakdowns.":
    "Agent의 도구 사용을 지켜봅니다: 전체 도구 호출 수, 가장 많이 부른 도구, 도구 오류와 걸린 시간, Observation 종류별 나눔.",
  "Review your LLM costs.": "LLM 비용을 살펴봅니다.",
  "Overview of traces, costs, scores, usage, and latencies in this project. Shown on the project home page.":
    "이 프로젝트의 Trace · 비용 · 점수 · 사용량 · 걸린 시간을 한눈에 봅니다. 프로젝트 첫 화면에 보입니다.",
  "Monitor latency metrics across traces and generations for performance optimization.":
    "성능을 높이려고 Trace와 generation의 걸린 시간 지표를 지켜봅니다.",
  "Track usage metrics across traces, observations, and scores to manage resource allocation.":
    "자원 배분을 관리하려고 Trace · Observation · 점수의 사용량 지표를 따라갑니다.",
  "Avg Output Tokens Per Second by Model": "모델별 초당 평균 출력 Token",
  "Average output tokens per second segmented by model":
    "모델별로 나눈 초당 평균 출력 Token 수",
  "Avg Time To First Token by Prompt Name (Observations)":
    "Prompt 이름별 첫 Token까지 평균 시간 (Observation)",
  "Average time to first token segmented by prompt name":
    "Prompt 이름별로 나눈 첫 Token까지의 평균 시간",
  "Cost by Environment": "환경별 비용",
  "Total cost broken down by trace.environment":
    "trace.environment별로 나눈 전체 비용",
  "Cost by Model Name": "모델 이름별 비용",
  "Total cost broken down by model name": "모델 이름별로 나눈 전체 비용",
  "Max Latency by User Id (Traces)": "사용자 ID별 최대 걸린 시간 (Trace)",
  "Maximum latency for the top 50 users by trace userId":
    "trace userId 기준 상위 50명 사용자의 최대 걸린 시간",
  "Observations by Type": "종류별 Observation",
  "Distribution of observations by type, e.g. agents, tools, generations, and spans":
    "종류별 Observation 분포(예: agent, tool, generation, span)",
  "P 95 Cost per Trace": "Trace당 비용 P95",
  "95th percentile of cost for each trace": "Trace마다의 비용 95번째 백분위수",
  "P 95 Input Cost per Observation": "Observation당 입력 비용 P95",
  "95th percentile of input cost for each observation (llm call)":
    "Observation(LLM 호출)마다의 입력 비용 95번째 백분위수",
  "P 95 Latency by Level (Observations)": "수준별 걸린 시간 P95 (Observation)",
  "P95 latency metrics for observations segmented by level":
    "수준별로 나눈 Observation의 걸린 시간 P95",
  "P 95 Latency by Model": "모델별 걸린 시간 P95",
  "P95 latency metrics for observations segmented by model":
    "모델별로 나눈 Observation의 걸린 시간 P95",
  "P 95 Latency by Observation Type": "Observation 종류별 걸린 시간 P95",
  "P95 latency segmented by observation type":
    "Observation 종류별로 나눈 걸린 시간 P95",
  "P 95 Latency by Use Case": "사용 사례별 걸린 시간 P95",
  "P95 latency metrics segmented by trace name":
    "Trace 이름별로 나눈 걸린 시간 P95",
  "P 95 Output Cost per Observation": "Observation당 출력 비용 P95",
  "95th percentile of output cost for each observation (llm call)":
    "Observation(LLM 호출)마다의 출력 비용 95번째 백분위수",
  "P 95 Time To First Token by Model": "모델별 첫 Token까지 시간 P95",
  "P95 time to first token metrics segmented by model":
    "모델별로 나눈 첫 Token까지 시간 P95",
  "P 95 Tool Latency by Tool": "도구별 걸린 시간 P95",
  "P95 execution latency of TOOL observations per tool, limited to the top 20":
    "TOOL Observation의 실행 걸린 시간 P95를 도구별로, 상위 20개까지 보입니다",
  "P 95 Tool Latency by Tool (over time)": "도구별 걸린 시간 P95 (시간 흐름)",
  "P95 execution latency of TOOL observations over time, one series per tool":
    "TOOL Observation의 실행 걸린 시간 P95를 시간 흐름에 따라 도구마다 선 하나로 보입니다",
  "Tool Errors by Tool": "도구별 도구 오류",
  "Failed tool executions (ERROR level) per tool, limited to the top 20":
    "실패한 도구 실행(ERROR 수준)을 도구별로, 상위 20개까지 보입니다",
  "Top 20 Called Tools": "많이 부른 도구 상위 20개",
  "Invocations per tool, including repeated calls within one observation, limited to the top 20":
    "도구별 호출 수(한 Observation 안에서 되풀이한 호출 포함), 상위 20개까지 보입니다",
  "Top 20 Use Cases (Observation) by Cost":
    "비용 상위 20개 사용 사례 (Observation)",
  "Aggregated model cost (observation.totalCost) by observation.name":
    "observation.name별로 모은 모델 비용(observation.totalCost)",
  "Top 20 Use Cases (Trace) by Cost": "비용 상위 20개 사용 사례 (Trace)",
  "Aggregated model cost (observation.totalCost) by trace.name":
    "trace.name별로 모은 모델 비용(observation.totalCost)",
  "Top 20 Users by Cost": "비용 상위 20명 사용자",
  "Aggregated model cost (observation.totalCost) by trace.userId":
    "trace.userId별로 모은 모델 비용(observation.totalCost)",
  "Total Count Observations": "전체 Observation 수",
  "Shows the count of Observations": "Observation 수를 보입니다",
  "Total Count Traces": "전체 Trace 수",
  "Shows the count of Traces": "Trace 수를 보입니다",
  "Total Observation Count": "전체 Observation 수",
  "Total count of observations across all environments":
    "모든 환경을 합친 Observation 수",
  "Total Observation Count (by env)": "전체 Observation 수 (환경별)",
  "Distribution of observation count across different environments":
    "환경별 Observation 수 분포",
  "Total Observation Count (over time)": "전체 Observation 수 (시간 흐름)",
  "Trend of observation count over time": "시간에 따른 Observation 수 추이",
  "Total Score Count (categorical)": "전체 점수 수 (분류)",
  "Total count of categorical scores across all environments":
    "모든 환경을 합친 분류 점수 수",
  "Trend of categorical score count over time": "시간에 따른 분류 점수 수 추이",
  "Total Score Count (numeric)": "전체 점수 수 (숫자)",
  "Trend of numeric score count over time": "시간에 따른 숫자 점수 수 추이",
  "Total count of numeric scores across all environments":
    "모든 환경을 합친 숫자 점수 수",
  "Total Tool Calls": "전체 도구 호출 수",
  "Total number of tool calls across observations, including parallel tool calls within a single observation":
    "모든 Observation의 도구 호출 수(한 Observation 안에서 동시에 부른 호출 포함)",
  "Total Tool Calls (over time)": "전체 도구 호출 수 (시간 흐름)",
  "Tool call volume over time, including parallel tool calls within a single observation":
    "시간에 따른 도구 호출 수(한 Observation 안에서 동시에 부른 호출 포함)",
  "Total Trace Count": "전체 Trace 수",
  "Total count of traces across all environments": "모든 환경을 합친 Trace 수",
  "Total Trace Count (by env)": "전체 Trace 수 (환경별)",
  "Distribution of trace count across different environments":
    "환경별 Trace 수 분포",
  "Total Trace Count (over time)": "전체 Trace 수 (시간 흐름)",
  "Trend of trace count over time": "시간에 따른 Trace 수 추이",
  "Total costs": "전체 비용",
  "Total cost across all use cases": "모든 사용 사례를 합친 비용",
};

export function displayBuiltInDashboardText(text: string): string;
export function displayBuiltInDashboardText(
  text: string | null | undefined,
): string | null | undefined;
export function displayBuiltInDashboardText(
  text: string | null | undefined,
): string | null | undefined {
  if (!text) return text;
  return builtInDashboardLabels[text] ?? text;
}
