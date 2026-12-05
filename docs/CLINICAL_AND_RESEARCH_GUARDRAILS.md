# Clinical and Research Guardrails

## Intended use

BiWave Sleep Toolkit V1 is an educational and self-monitoring prototype. It is not a medical device, diagnostic application, clinical decision-support system, or substitute for professional assessment.

## Prohibited V1 behaviors

- No diagnosis of insomnia, obstructive sleep apnea, restless legs syndrome, depression, anxiety, or another condition.
- No automated medication advice.
- No automatic sleep restriction or sleep compression prescription.
- No severity classification or triage solely from a questionnaire score.
- No claim that an EMA interaction or body map directly measures autonomic activity, neural arousal, or a physiological signal.
- No fabricated biometric data or simulated physiological charts represented as measured data.

## User-facing language

Use: “tự báo cáo”, “ước tính”, “tự phản ánh”, “chủ đề cần trao đổi”, “nội dung giáo dục”.

Avoid: “chẩn đoán”, “phát hiện bệnh”, “nguy cơ nặng” or “phác đồ cá nhân” unless a future, separately approved and validated clinical program supports the exact claim.

## CBT-I content

V1 explains concepts and offers optional reflective exercises. It does not prescribe a personalized treatment sequence. Sleep restriction is a clinical treatment component and should not be auto-generated in a public youth-oriented prototype. Relaxation activities are optional; users may stop at any time and should not be instructed to force breathing or endure discomfort.

## Data minimization

- Do not collect real names, full birth dates, phone numbers, email addresses, medical record numbers, or identifiable patient data.
- V1 has no server-side diary database. LocalStorage is not encrypted storage and is not appropriate for sensitive clinical records.
- Export files may contain personal notes; users should keep them private.
- Do not upload real participant data to public GitHub repositories, issue trackers, screenshots, or demo videos.

## Human-participant research

For ISEF 2027, human-participant research includes interacting with individuals to collect survey, questionnaire, test, prototype-app, or other study data. The official Human Participants guidance states that projects must receive IRB review and approval before experimentation. If participants are minors, the rules require participant assent and written parental permission; online surveys to minors require parental permission before the minor accesses the survey. Student researchers are prohibited from independently diagnosing a human condition or publishing a diagnostic application without appropriate approvals.

Therefore:

1. Use synthetic data for the public demo.
2. Do not recruit or test other people with the app until the applicable IRB/SRC has reviewed the research plan and granted required approval.
3. Attach the complete survey/prototype interaction materials to the protocol where required.
4. Confirm local Vietnamese law, school requirements, affiliate-fair rules, and ISEF rules with the adult sponsor and qualified reviewers.
5. Obtain appropriate assent/consent and parental permission when required.
6. Treat any substantive changes to the study protocol as requiring review before resuming.

## Expert review

All medical/scientific educational content and any future treatment-like functionality should be reviewed by qualified sleep-medicine and mental-health professionals. Expert feedback is not a substitute for formal ethics approval where human-participant rules apply.

## Assessment instrument status

- BMSEP-12 is an original BiWave-developed pilot questionnaire with a 28-day recall period. It has not been psychometrically validated and must not be described as a standardized clinical scale. Its raw scores have no clinical cut-offs.
- MOS Sleep-R is a standardized four-week candidate in the registry, but its content is disabled pending QualityMetric authorization and a suitable approved Vietnamese version/translation.
- SCI-8 is a different construct focused on insomnia symptoms; it is not presented as an interchangeable multidimensional sleep-quality scale.
- Never transfer cut-offs, norms, reliability coefficients or validity claims from one instrument to another.
