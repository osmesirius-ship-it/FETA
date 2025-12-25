#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="${PROJECT_ROOT}/backend"

PASS_COUNT=0
WARN_COUNT=0
FAIL_COUNT=0

print_header() {
  printf "\n== %s ==\n" "$1"
}

pass() {
  PASS_COUNT=$((PASS_COUNT + 1))
  printf "PASS: %s\n" "$1"
}

warn() {
  WARN_COUNT=$((WARN_COUNT + 1))
  printf "WARN: %s\n" "$1"
}

fail() {
  FAIL_COUNT=$((FAIL_COUNT + 1))
  printf "FAIL: %s\n" "$1"
}

have_cmd() {
  command -v "$1" >/dev/null 2>&1
}

rg_or_grep() {
  local pattern="$1"
  local path="$2"
  if have_cmd rg; then
    rg -n --fixed-strings "$pattern" "$path" >/dev/null 2>&1
  else
    grep -R --line-number --fixed-strings "$pattern" "$path" >/dev/null 2>&1
  fi
}

print_header "Environment"

if [[ -n "${STRIPE_SECRET_KEY:-}" ]]; then
  pass "STRIPE_SECRET_KEY is set"
  if [[ "${NODE_ENV:-}" == "production" && "${STRIPE_SECRET_KEY}" == sk_test_* ]]; then
    warn "STRIPE_SECRET_KEY is a test key while NODE_ENV=production"
  fi
else
  fail "STRIPE_SECRET_KEY is missing"
fi

if [[ -n "${STRIPE_WEBHOOK_SECRET:-}" ]]; then
  pass "STRIPE_WEBHOOK_SECRET is set"
else
  warn "STRIPE_WEBHOOK_SECRET is missing"
fi

if [[ -n "${MONGODB_URI:-}" ]]; then
  pass "MONGODB_URI is set"
  if [[ "${NODE_ENV:-}" == "production" && "${MONGODB_URI}" == *"localhost"* ]]; then
    warn "MONGODB_URI points to localhost in production"
  fi
else
  fail "MONGODB_URI is missing"
fi

if [[ -n "${NODE_ENV:-}" ]]; then
  pass "NODE_ENV is set to ${NODE_ENV}"
else
  warn "NODE_ENV is not set"
fi

print_header "Stripe Connect Setup"

if rg_or_grep "stripe.accounts.create" "${BACKEND_DIR}"; then
  pass "Stripe Connect account creation detected"
else
  warn "No Stripe Connect account creation found"
fi

if rg_or_grep "transfer_data" "${BACKEND_DIR}/controllers/paymentController.js"; then
  pass "Payment intent transfer_data configured"
else
  warn "Payment intent transfer_data not found"
fi

if rg_or_grep "application_fee_amount" "${BACKEND_DIR}/controllers/paymentController.js"; then
  pass "Application fee configured on payment intent"
else
  warn "Application fee not configured on payment intent"
fi

print_header "Webhook Configuration"

if rg_or_grep "stripe.webhooks" "${BACKEND_DIR}"; then
  pass "Stripe webhook signature verification found"
else
  warn "No Stripe webhook signature verification found"
fi

if rg_or_grep "/webhook" "${BACKEND_DIR}"; then
  pass "Webhook route appears configured"
else
  warn "No webhook route detected"
fi

if rg_or_grep "express.raw" "${BACKEND_DIR}"; then
  pass "Raw body middleware detected for webhooks"
else
  warn "Raw body middleware not detected (required for Stripe webhooks)"
fi

print_header "Production Database Setup"

if rg_or_grep "mongoose.connect" "${BACKEND_DIR}/server.js"; then
  pass "MongoDB connection setup found"
else
  fail "MongoDB connection setup not found"
fi

if rg_or_grep "mongodb://localhost" "${BACKEND_DIR}/server.js"; then
  warn "Localhost MongoDB fallback present in server.js"
else
  pass "No localhost MongoDB fallback detected"
fi

if rg_or_grep "paymentSchema.index" "${BACKEND_DIR}/models/Payment.js"; then
  pass "Payment indexes detected"
else
  warn "Payment indexes not found"
fi

print_header "Email Integration"

if rg_or_grep "nodemailer" "${BACKEND_DIR}"; then
  warn "nodemailer dependency present but no usage found"
else
  warn "No email integration detected"
fi

print_header "Error Handling & Logging"

if rg_or_grep "app.use\\(.*morgan" "${BACKEND_DIR}"; then
  pass "Request logging middleware detected"
else
  warn "Request logging middleware not detected"
fi

if rg_or_grep "console.error" "${BACKEND_DIR}"; then
  pass "Error logging detected"
else
  warn "Error logging not detected"
fi

print_header "Testing Coverage"

if have_cmd npm && [[ -f "${BACKEND_DIR}/package.json" ]]; then
  pass "npm and backend package.json detected"
else
  warn "npm or backend package.json missing"
fi

if have_cmd rg; then
  TEST_FILES=$(rg --files -g "*.test.js" "${BACKEND_DIR}" || true)
  TEST_COUNT=$(printf "%s\n" "${TEST_FILES}" | sed '/^$/d' | wc -l | tr -d ' ')
else
  TEST_COUNT=$(find "${BACKEND_DIR}" -name "*.test.js" | wc -l | tr -d ' ')
fi

if [[ "${TEST_COUNT}" -gt 0 ]]; then
  pass "Found ${TEST_COUNT} test file(s)"
else
  warn "No test files found for payment flows"
fi

print_header "Performance Testing"

PERF_TOOL_FOUND=0

if [[ -f "${BACKEND_DIR}/package.json" ]]; then
  if rg_or_grep "\"k6\"" "${BACKEND_DIR}/package.json" || rg_or_grep "\"artillery\"" "${BACKEND_DIR}/package.json" || rg_or_grep "\"autocannon\"" "${BACKEND_DIR}/package.json"; then
    PERF_TOOL_FOUND=1
  fi
fi

for dir in perf performance loadtest loadtests k6 artillery autocannon; do
  if [[ -d "${PROJECT_ROOT}/${dir}" ]]; then
    PERF_TOOL_FOUND=1
  fi
done

if [[ "${PERF_TOOL_FOUND}" -eq 1 ]]; then
  pass "Performance testing tooling detected"
else
  warn "No performance testing tooling detected"
fi

print_header "Summary"

printf "Passed: %s | Warnings: %s | Failed: %s\n" "${PASS_COUNT}" "${WARN_COUNT}" "${FAIL_COUNT}"

if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
fi
