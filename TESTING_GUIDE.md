# Testing Guide: AI-Generated Instructions Feature

## ✅ Pre-Testing Checklist

Before testing, ensure:
- [ ] `@google/generative-ai` package is installed
- [ ] Gemini API key is added to `.env.local`
- [ ] Development server has been restarted
- [ ] You're signed in to the application

## 🧪 Test Scenarios

### Test 1: Basic Functionality ✨
**Goal**: Verify AI generation works with a simple agent name

**Steps**:
1. Navigate to agent creation page
2. Enter agent name: `Interview Coach`
3. Click "AI Generate" button
4. Wait 2-3 seconds

**Expected Result**:
- ✅ Loading toast appears: "Generating AI instructions..."
- ✅ Loading toast disappears after 2-3 seconds
- ✅ Success toast appears: "AI-generated instructions added successfully!"
- ✅ Instructions textarea is populated with AI-generated content
- ✅ Instructions mention "interview" and "coach" concepts
- ✅ Instructions are 50-150 words
- ✅ Instructions start with "You are..."

---

### Test 2: Validation - Empty Agent Name ❌
**Goal**: Ensure validation prevents generation without agent name

**Steps**:
1. Navigate to agent creation page
2. Leave agent name field empty
3. Click "AI Generate" button

**Expected Result**:
- ✅ Error toast appears immediately
- ✅ Message: "Please enter an agent name first before generating instructions."
- ✅ No API call is made
- ✅ No loading state shown

---

### Test 3: Different Agent Types 🎯
**Goal**: Test AI generates different instructions for different agent types

**Test Cases**:

**a) Technical Agent**
- Agent Name: `Code Reviewer`
- Expected: Instructions about code review, best practices, technical feedback

**b) Creative Agent**
- Agent Name: `Story Writer`
- Expected: Instructions about storytelling, creativity, narrative

**c) Business Agent**
- Agent Name: `Marketing Strategist`
- Expected: Instructions about marketing, strategy, campaigns

**d) Educational Agent**
- Agent Name: `Math Tutor`
- Expected: Instructions about teaching, explaining concepts, patience

**Steps for each**:
1. Enter agent name
2. Click "AI Generate"
3. Review generated instructions
4. Verify instructions are contextually relevant

**Expected Result**:
- ✅ Each agent gets unique, relevant instructions
- ✅ Instructions match the agent's domain/purpose
- ✅ No generic or repeated content

---

### Test 4: Error Handling - Missing API Key 🔑
**Goal**: Test behavior when API key is not configured

**Steps**:
1. Remove `GEMINI_API_KEY` from `.env.local` (or set to empty string)
2. Restart development server
3. Navigate to agent creation page
4. Enter agent name: `Test Agent`
5. Click "AI Generate" button

**Expected Result**:
- ✅ Error toast appears
- ✅ Message: "Gemini API is not configured. Please add your API key to the .env.local file."
- ✅ Instructions field remains empty
- ✅ User can still manually enter instructions

**Cleanup**: Add API key back and restart server

---

### Test 5: Form Integration 📝
**Goal**: Verify generated instructions integrate properly with form

**Steps**:
1. Enter agent name: `Customer Support`
2. Click "AI Generate"
3. Wait for instructions to populate
4. Edit the generated instructions (add/remove text)
5. Submit the form

**Expected Result**:
- ✅ Instructions can be edited after generation
- ✅ Character count updates correctly
- ✅ Form validation works with generated content
- ✅ Form can be submitted successfully
- ✅ Agent is created with the instructions

---

### Test 6: Multiple Generations 🔄
**Goal**: Test generating instructions multiple times

**Steps**:
1. Enter agent name: `Data Analyst`
2. Click "AI Generate"
3. Wait for instructions
4. Change agent name to: `Financial Advisor`
5. Click "AI Generate" again
6. Wait for new instructions

**Expected Result**:
- ✅ First instructions are generated successfully
- ✅ Second generation replaces first instructions
- ✅ Second instructions are relevant to "Financial Advisor"
- ✅ No errors or conflicts

---

### Test 7: Long Agent Names 📏
**Goal**: Test with longer, more descriptive agent names

**Test Cases**:
- `Senior Full Stack Developer Specializing in React and Node.js`
- `Healthcare Professional Mental Health Counselor`
- `Bilingual Customer Service Representative English Spanish`

**Steps**:
1. Enter long agent name
2. Click "AI Generate"
3. Review generated instructions

**Expected Result**:
- ✅ API handles long names without errors
- ✅ Generated instructions incorporate key terms
- ✅ Instructions remain professional and coherent

---

### Test 8: Special Characters 🔤
**Goal**: Test agent names with special characters

**Test Cases**:
- `AI/ML Engineer`
- `Front-End Developer`
- `DevOps & Cloud Architect`

**Steps**:
1. Enter agent name with special characters
2. Click "AI Generate"
3. Review results

**Expected Result**:
- ✅ No errors from special characters
- ✅ Instructions generated successfully
- ✅ Special characters handled appropriately

---

### Test 9: Network Error Simulation 🌐
**Goal**: Test behavior with network issues

**Steps**:
1. Open browser DevTools
2. Go to Network tab
3. Enable "Offline" mode
4. Enter agent name: `Test Agent`
5. Click "AI Generate"
6. Disable offline mode after seeing error

**Expected Result**:
- ✅ Error toast appears
- ✅ Message mentions network/connection issue
- ✅ App doesn't crash
- ✅ Can retry after fixing connection

---

### Test 10: Loading State UI 🔄
**Goal**: Verify loading indicators work correctly

**Steps**:
1. Enter agent name: `Project Manager`
2. Click "AI Generate"
3. Observe UI during generation
4. Do NOT interact with other elements

**Expected Result**:
- ✅ "AI Generate" button becomes disabled during loading
- ✅ Loading toast is visible
- ✅ User cannot click button multiple times
- ✅ Form remains interactive (can still type)
- ✅ Button re-enables after completion

---

## 🔍 Visual Testing

### Check These UI Elements:
- [ ] Button text says "AI Generate" with sparkle icon
- [ ] Button is styled consistently with other buttons
- [ ] Loading toast has appropriate styling
- [ ] Success toast is green/positive color
- [ ] Error toasts are red/warning color
- [ ] Generated text is readable in textarea
- [ ] Character counter updates correctly

---

## 🐛 Common Issues & Solutions

### Issue: "API key not configured" error
**Solution**: 
1. Check `.env.local` has `GEMINI_API_KEY`
2. Verify no extra spaces or quotes
3. Restart development server

### Issue: Instructions are cut off
**Solution**: 
- This is expected behavior (max 150 words)
- Gemini prompt includes length constraints

### Issue: Generic instructions generated
**Solution**:
- Agent name might be too vague
- Try more descriptive names
- Example: "Coach" → "Career Development Coach"

### Issue: Slow generation (>5 seconds)
**Possible Causes**:
- Network latency
- Gemini API server load
- Generally normal for AI generation

### Issue: Instructions in wrong language
**Solution**:
- Check if agent name is in English
- Gemini responds based on input language

---

## 📊 Performance Benchmarks

### Expected Response Times:
| Scenario | Time |
|----------|------|
| Validation error | < 100ms |
| API call to response | 1.5-3 seconds |
| UI update after response | < 50ms |
| **Total user wait time** | **2-3 seconds** |

### API Limits (Free Tier):
- Requests per minute: 60
- Requests per day: 1,500
- Tokens per minute: 1,000,000

---

## ✅ Final Acceptance Criteria

The feature is ready for production if:

- [ ] All 10 test scenarios pass
- [ ] No console errors during normal use
- [ ] Loading states work correctly
- [ ] Error messages are user-friendly
- [ ] Generated instructions are relevant and professional
- [ ] Form submission works with generated content
- [ ] API key is properly secured (not in client code)
- [ ] Documentation is complete and accurate

---

## 📝 Test Results Template

Use this template to document your testing:

```markdown
## Test Results - [Date]

**Tester**: [Your Name]
**Environment**: Development / Staging / Production
**Browser**: Chrome / Firefox / Safari / Edge

### Test Results Summary
- ✅ Test 1: Basic Functionality - PASS
- ✅ Test 2: Validation - PASS
- ✅ Test 3: Different Agent Types - PASS
- ✅ Test 4: Error Handling - PASS
- ✅ Test 5: Form Integration - PASS
- ✅ Test 6: Multiple Generations - PASS
- ✅ Test 7: Long Agent Names - PASS
- ✅ Test 8: Special Characters - PASS
- ✅ Test 9: Network Error - PASS
- ✅ Test 10: Loading State - PASS

### Issues Found
[List any issues discovered during testing]

### Notes
[Any additional observations or recommendations]
```

---

## 🎉 Success Indicators

Your implementation is successful when:
1. Users can generate relevant instructions in 2-3 seconds
2. The feature enhances user experience (vs random samples)
3. No crashes or console errors
4. Error handling provides helpful guidance
5. Generated content is consistently professional

Happy Testing! 🚀
