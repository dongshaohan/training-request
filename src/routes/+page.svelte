<script lang="ts">
  import { onMount } from 'svelte';
  import CourseCard from '$lib/components/CourseCard.svelte';
  import ApplicationPreview from '$lib/components/ApplicationPreview.svelte';
  import DynamicFields from '$lib/components/DynamicFields.svelte';
  import LocationSelector from '$lib/components/LocationSelector.svelte';
  import ReportChart from '$lib/components/ReportChart.svelte';
  import Stepper from '$lib/components/Stepper.svelte';
  import { courses } from '$lib/data/courses';
  import { mockReportApplications } from '$lib/data/applications';
  import {
    canEditPersonalInformation,
    canEditTrainingArrangement,
    copyApplicationDraft,
    getCourseStatus,
    hasScheduleConflict,
    isRegistrationOpen,
    validateDraft
  } from '$lib/domain/training';
  import type { Applicant, Application, ApplicationDraft, Course } from '$lib/types/training';

  type View = 'courses' | 'detail' | 'apply' | 'applications' | 'reports';
  const blankApplicant = (): Applicant => ({
    fullName: '',
    employeeId: '',
    department: '',
    email: '',
    phone: '',
    address: '',
    emergencyContact: '',
    emergencyPhone: '',
    jobTitle: '',
    workLocation: '',
    manager: '',
    accessibilityNeeds: '',
    notes: ''
  });
  const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  const formatDate = (value: string) => dateFormatter.format(new Date(value));

  let view = $state<View>('courses');
  let search = $state('');
  let mode = $state<'all' | 'online' | 'offline'>('all');
  let category = $state('all');
  let courseSort = $state<'start' | 'deadline' | 'title'>('start');
  let courseStatus = $state<
    'all' | 'open' | 'applied' | 'full' | 'closed' | 'in-progress' | 'ended'
  >('all');
  let selectedCourseId = $state<string | null>(null);
  let step = $state(1);
  let errors = $state<Record<string, string>>({});
  let notice = $state('');
  let editingId = $state<string | null>(null);
  let acknowledgement = $state(false);
  let reportMode = $state<'all' | 'online' | 'offline'>('all');
  let reportStatus = $state<'all' | 'confirmed' | 'cancelled'>('all');
  let reportCourseId = $state('all');
  let reportFrom = $state('');
  let reportTo = $state('');
  let applications = $state<Application[]>([]);
  let draft = $state<ApplicationDraft>({
    courseId: '',
    sessionId: '',
    applicant: blankApplicant(),
    extraAnswers: {}
  });

  const selectedCourse = $derived(courses.find((course) => course.id === selectedCourseId) ?? null);
  const selectedSession = $derived(
    selectedCourse?.sessions.find((session) => session.id === draft.sessionId)
  );
  const selectedLocation = $derived(
    selectedSession?.locations?.find((location) => location.id === draft.locationId)
  );
  const arrangementEditable = $derived(
    !editingId || !selectedSession || canEditTrainingArrangement(selectedSession.startAt)
  );
  const filteredCourses = $derived(
    courses
      .filter(
        (course) =>
          (mode === 'all' || course.mode === mode) &&
          (category === 'all' || course.category === category) &&
          (courseStatus === 'all' ||
            (courseStatus === 'applied'
              ? applications.some(
                  (application) =>
                    application.courseId === course.id && application.status === 'confirmed'
                )
              : getCourseStatus(course) === courseStatus)) &&
          `${course.title}${course.code}${course.instructor}`
            .toLowerCase()
            .includes(search.toLowerCase())
      )
      .toSorted((left, right) =>
        courseSort === 'title'
          ? left.title.localeCompare(right.title, 'zh-CN')
          : new Date(
              courseSort === 'start' ? left.sessions[0].startAt : left.registrationDeadline
            ).getTime() -
            new Date(
              courseSort === 'start' ? right.sessions[0].startAt : right.registrationDeadline
            ).getTime()
      )
  );
  const reportApplications = $derived(
    [...mockReportApplications, ...applications].filter(
      (application) =>
        (reportMode === 'all' ||
          courses.find((course) => course.id === application.courseId)?.mode === reportMode) &&
        (reportStatus === 'all' || application.status === reportStatus) &&
        (reportCourseId === 'all' || application.courseId === reportCourseId) &&
        (!reportFrom || application.submittedAt >= reportFrom) &&
        (!reportTo || application.submittedAt <= `${reportTo}T23:59:59`)
    )
  );

  onMount(() => {
    const saved = localStorage.getItem('learnflow-applications');
    if (saved) {
      applications = JSON.parse(saved) as Application[];
    }
    const savedEnrollment = localStorage.getItem('learnflow-location-enrollment');
    if (savedEnrollment) {
      const enrollment = JSON.parse(savedEnrollment) as Record<string, number>;
      for (const course of courses) {
        for (const session of course.sessions) {
          for (const location of session.locations ?? []) {
            if (typeof enrollment[location.id] === 'number') {
              location.enrolled = enrollment[location.id];
            }
          }
        }
      }
    }
  });

  function persist() {
    localStorage.setItem('learnflow-applications', JSON.stringify(applications));
    const enrollment = Object.fromEntries(
      courses.flatMap((course) =>
        course.sessions.flatMap((session) =>
          (session.locations ?? []).map((location) => [location.id, location.enrolled])
        )
      )
    );
    localStorage.setItem('learnflow-location-enrollment', JSON.stringify(enrollment));
  }
  function startApplication(course: Course) {
    if (getCourseStatus(course) !== 'open') {
      notice = '该课程当前不可报名，请选择其他课程。';
      return;
    }
    selectedCourseId = course.id;
    step = 1;
    editingId = null;
    errors = {};
    notice = '';
    acknowledgement = false;
    draft = {
      courseId: course.id,
      sessionId: course.sessions[0]?.id ?? '',
      applicant: blankApplicant(),
      extraAnswers: {}
    };
    view = 'apply';
  }
  function openCourseDetails(course: Course) {
    selectedCourseId = course.id;
    notice = '';
    view = 'detail';
  }
  function selectSession(sessionId: string) {
    draft.sessionId = sessionId;
    draft.locationId = undefined;
  }
  function goNext() {
    if (!selectedCourse) {
      return;
    }
    const validation = validateDraft(draft, selectedCourse);
    const relevant =
      step === 1
        ? [
            'fullName',
            'employeeId',
            'department',
            'email',
            'phone',
            'address',
            'emergencyContact',
            'emergencyPhone'
          ]
        : [
            'sessionId',
            'locationId',
            ...(selectedCourse.extraFields?.map((field) => field.id) ?? [])
          ];
    errors = Object.fromEntries(
      Object.entries(validation).filter(([key]) => relevant.includes(key))
    );
    if (Object.keys(errors).length === 0) {
      step += 1;
    }
  }
  function submitApplication() {
    if (!selectedCourse || !selectedSession) {
      return;
    }
    if (!editingId && !isRegistrationOpen(selectedCourse)) {
      notice = '报名截止时间已过，请选择其他课程。';
      view = 'courses';
      return;
    }
    if (!editingId && !acknowledgement) {
      notice = '请阅读并确认培训安排说明后再提交。';
      return;
    }
    errors = validateDraft(draft, selectedCourse);
    if (Object.keys(errors).length) {
      step = 1;
      return;
    }
    const existingApplication = editingId
      ? applications.find((application) => application.id === editingId)
      : undefined;
    const keepsCurrentLocation =
      existingApplication?.locationId === selectedLocation?.id &&
      existingApplication?.sessionId === draft.sessionId;
    if (
      selectedLocation &&
      selectedLocation.enrolled >= selectedLocation.capacity &&
      !keepsCurrentLocation
    ) {
      errors = { locationId: '该地点刚刚满员，请重新选择。' };
      step = 2;
      return;
    }
    if (hasScheduleConflict(selectedSession, applications, courses, editingId ?? undefined)) {
      errors = { sessionId: '该场次与已有确认培训时间冲突，请选择其他时间。' };
      step = 2;
      return;
    }
    const duplicate = applications.some(
      (application) =>
        application.courseId === draft.courseId &&
        application.status === 'confirmed' &&
        application.id !== editingId
    );
    if (duplicate) {
      notice = '你已报名此课程，无法重复提交。';
      view = 'applications';
      return;
    }
    if (editingId) {
      const index = applications.findIndex((application) => application.id === editingId);
      const previous = applications[index];
      const previousCourse = courses.find((course) => course.id === previous.courseId);
      const previousLocation = previousCourse?.sessions
        .find((session) => session.id === previous.sessionId)
        ?.locations?.find((location) => location.id === previous.locationId);
      const changedVenue =
        previous.sessionId !== draft.sessionId || previousLocation?.id !== selectedLocation?.id;
      if (changedVenue) {
        if (previousLocation) {
          previousLocation.enrolled = Math.max(0, previousLocation.enrolled - 1);
        }
        if (selectedLocation) {
          selectedLocation.enrolled += 1;
        }
      }
      applications[index] = { ...applications[index], ...copyApplicationDraft(draft) };
      notice = '申请信息已更新。';
    } else {
      if (selectedLocation) {
        selectedLocation.enrolled += 1;
      }
      applications.push({
        ...copyApplicationDraft(draft),
        id: crypto.randomUUID(),
        status: 'confirmed',
        submittedAt: new Date().toISOString()
      });
      notice = '报名成功，已为你保留培训名额。';
    }
    persist();
    view = 'applications';
  }
  function editApplication(application: Application) {
    const session = courses
      .find((course) => course.id === application.courseId)
      ?.sessions.find((item) => item.id === application.sessionId);
    if (!session || !canEditPersonalInformation(session.startAt)) {
      notice = '课程已经开始，申请信息不可再修改。';
      return;
    }
    selectedCourseId = application.courseId;
    editingId = application.id;
    draft = copyApplicationDraft(application);
    step = 1;
    errors = {};
    notice = '';
    acknowledgement = true;
    view = 'apply';
  }
  function cancelApplication(application: Application) {
    if (
      !confirm(
        `确认取消「${courses.find((course) => course.id === application.courseId)?.title}」的报名吗？`
      )
    ) {
      return;
    }
    application.status = 'cancelled';
    const course = courses.find((item) => item.id === application.courseId);
    const location = course?.sessions
      .find((session) => session.id === application.sessionId)
      ?.locations?.find((item) => item.id === application.locationId);
    if (location) {
      location.enrolled = Math.max(0, location.enrolled - 1);
    }
    persist();
    notice = '报名已取消，线下名额已释放。';
  }
  function setView(next: View) {
    view = next;
    notice = '';
  }
</script>

<svelte:head><title>LearnFlow | 学习培训申请</title></svelte:head>

<header class="border-b border-slate-200 bg-white">
  <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
    <button
      type="button"
      class="flex items-center gap-3 text-left"
      onclick={() => setView('courses')}
      ><span
        class="grid h-10 w-10 place-items-center rounded-xl bg-navy text-lg font-bold text-white"
        >L</span
      ><span
        ><strong class="block text-lg text-ink">LearnFlow</strong><span
          class="text-xs text-slate-500">学习培训申请中心</span
        ></span
      ></button
    >
    <nav class="flex gap-1 rounded-xl bg-slate-100 p-1 text-sm font-semibold" aria-label="主导航">
      {#each [['courses', '课程'], ['applications', '我的申请'], ['reports', '统计报表']] as [key, label] (key)}
        <button
          type="button"
          class="rounded-lg px-3 py-2 transition sm:px-4"
          class:bg-white={view === key}
          class:text-teal-700={view === key}
          class:shadow-sm={view === key}
          onclick={() => setView(key as View)}>{label}</button
        >
      {/each}
    </nav>
  </div>
</header>

<main class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
  {#if notice}<div
      class="mb-6 flex items-center justify-between rounded-xl border border-teal-200 bg-mint px-4 py-3 text-sm font-medium text-teal-800"
    >
      <span>{notice}</span><button type="button" aria-label="关闭提示" onclick={() => (notice = '')}
        >×</button
      >
    </div>{/if}

  {#if view === 'courses'}
    <section
      class="mb-8 grid gap-6 rounded-3xl bg-navy px-6 py-8 text-white md:grid-cols-[1.5fr_1fr] md:px-10"
    >
      <div>
        <p class="mb-3 text-sm font-semibold tracking-widest text-teal-200">
          LEARNING THAT MOVES YOU
        </p>
        <h1 class="max-w-2xl text-3xl leading-tight font-semibold sm:text-4xl">
          为下一步成长，选择合适的学习体验。
        </h1>
        <p class="mt-4 max-w-xl text-sm leading-6 text-slate-300">
          浏览线上与线下课程，在一个简洁的申请流程中完成报名、预览和后续管理。
        </p>
      </div>
      <div class="rounded-2xl border border-white/15 bg-white/10 p-5">
        <p class="text-sm text-slate-300">本月学习活动</p>
        <p class="mt-2 text-4xl font-semibold">
          {courses.length}<span class="ml-2 text-base font-normal text-slate-300">门课程</span>
        </p>
        <p class="mt-5 text-sm text-teal-100">线下地点实时显示剩余名额</p>
      </div>
    </section>
    <section class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="text-2xl font-semibold text-ink">探索课程</h2>
        <p class="mt-1 text-sm text-slate-500">选择一门课程开始你的申请</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <input
          class="w-56 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
          placeholder="搜索课程、编号或讲师"
          bind:value={search}
        /><select
          class="w-36 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
          bind:value={mode}
          ><option value="all">全部方式</option><option value="online">线上培训</option><option
            value="offline">线下培训</option
          ></select
        ><select
          class="w-36 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
          bind:value={category}
          ><option value="all">全部类别</option
          >{#each [...new Set(courses.map((course) => course.category))] as courseCategory (courseCategory)}<option
              value={courseCategory}>{courseCategory}</option
            >{/each}</select
        ><select
          class="w-36 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
          bind:value={courseStatus}
          ><option value="all">全部状态</option><option value="open">可报名</option><option
            value="applied">已报名</option
          ><option value="full">已满员</option><option value="closed">已截止</option><option
            value="in-progress">进行中</option
          ><option value="ended">已结束</option></select
        ><select
          class="w-36 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
          bind:value={courseSort}
          ><option value="start">最近开课</option><option value="deadline">报名截止时间</option
          ><option value="title">课程名称</option></select
        >
      </div>
    </section>
    {#if filteredCourses.length}<div class="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {#each filteredCourses as course (course.id)}<CourseCard
            {course}
            applied={applications.some(
              (item) => item.courseId === course.id && item.status === 'confirmed'
            )}
            onSelect={openCourseDetails}
          />{/each}
      </div>{:else}<div
        class="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500"
      >
        没有找到匹配的课程，请调整筛选条件。
      </div>{/if}
  {:else if view === 'detail' && selectedCourse}
    <section class="mx-auto max-w-4xl">
      <button
        type="button"
        class="mb-6 text-sm font-semibold text-teal-700"
        onclick={() => setView('courses')}>← 返回课程列表</button
      >
      <div class="overflow-hidden rounded-3xl bg-white shadow-sm">
        <div class="bg-navy px-6 py-8 text-white sm:px-9">
          <p class="text-xs font-bold tracking-widest text-teal-200">
            {selectedCourse.code} · {selectedCourse.category}
          </p>
          <div class="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <h1 class="text-3xl font-semibold">{selectedCourse.title}</h1>
              <p class="mt-3 max-w-2xl leading-7 text-slate-300">
                {selectedCourse.description}
              </p>
            </div>
            <span class="w-fit rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold"
              >{selectedCourse.mode === 'online' ? '线上学习' : '线下培训'}</span
            >
          </div>
        </div>
        <div class="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.2fr_0.8fr]">
          <div class="space-y-7">
            <section>
              <h2 class="text-lg font-semibold text-ink">课程信息</h2>
              <dl class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt class="text-slate-500">讲师</dt>
                  <dd class="mt-1 font-medium">{selectedCourse.instructor}</dd>
                </div>
                <div>
                  <dt class="text-slate-500">课程时长</dt>
                  <dd class="mt-1 font-medium">
                    {selectedCourse.durationHours} 小时
                  </dd>
                </div>
                <div>
                  <dt class="text-slate-500">报名截止</dt>
                  <dd class="mt-1 font-medium">
                    {formatDate(selectedCourse.registrationDeadline)}
                  </dd>
                </div>
                <div>
                  <dt class="text-slate-500">学习方式</dt>
                  <dd class="mt-1 font-medium">
                    {selectedCourse.mode === 'online' ? '线上直播学习' : '线下互动工作坊'}
                  </dd>
                </div>
                <div>
                  <dt class="text-slate-500">适用人群</dt>
                  <dd class="mt-1 font-medium">{selectedCourse.audience}</dd>
                </div>
                <div>
                  <dt class="text-slate-500">前置要求</dt>
                  <dd class="mt-1 font-medium">
                    {selectedCourse.prerequisites.join('、')}
                  </dd>
                </div>
              </dl>
              <h3 class="mt-5 text-sm font-semibold text-ink">学习目标</h3>
              <ul class="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                {#each selectedCourse.objectives as objective (objective)}<li>
                    {objective}
                  </li>{/each}
              </ul>
            </section>
            <section>
              <h2 class="text-lg font-semibold text-ink">可选培训场次</h2>
              <div class="mt-4 space-y-3">
                {#each selectedCourse.sessions as session (session.id)}<div
                    class="rounded-xl border border-slate-200 p-4"
                  >
                    <p class="font-semibold text-ink">
                      {formatDate(session.startAt)} — {formatDate(session.endAt)}
                    </p>
                    {#if selectedCourse.mode === 'online'}<p class="mt-2 text-sm text-slate-600">
                        {session.meetingUrl}
                      </p>{:else}<div class="mt-3 grid gap-2 sm:grid-cols-2">
                        {#each session.locations ?? [] as location (location.id)}<p
                            class="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600"
                          >
                            {location.name} · 剩余 {Math.max(
                              0,
                              location.capacity - location.enrolled
                            )} 席
                          </p>{/each}
                      </div>{/if}
                  </div>{/each}
              </div>
            </section>
            {#if selectedCourse.extraFields?.length}<section>
                <h2 class="text-lg font-semibold text-ink">报名时需补充</h2>
                <p class="mt-2 text-sm text-slate-600">
                  {selectedCourse.extraFields.map((field) => field.label).join('、')}
                </p>
              </section>{/if}
          </div>
          <aside class="h-fit rounded-2xl bg-slate-50 p-5">
            <h2 class="font-semibold text-ink">报名说明</h2>
            <ul class="mt-3 space-y-3 text-sm leading-6 text-slate-600">
              <li>完成报名后可在“我的申请”中查看状态。</li>
              <li>课程开始前 24 小时可修改培训时间、地点和补充信息。</li>
              <li>开始前 24 小时内仍可更新联系方式。</li>
            </ul>
            <button
              type="button"
              class="mt-6 w-full rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
              disabled={getCourseStatus(selectedCourse) !== 'open' ||
                applications.some(
                  (item) => item.courseId === selectedCourse.id && item.status === 'confirmed'
                )}
              onclick={() => startApplication(selectedCourse)}
              >{getCourseStatus(selectedCourse) !== 'open'
                ? '当前不可报名'
                : applications.some(
                      (item) => item.courseId === selectedCourse.id && item.status === 'confirmed'
                    )
                  ? '已提交申请'
                  : '开始报名'}</button
            >
          </aside>
        </div>
      </div>
    </section>
  {:else if view === 'apply' && selectedCourse}
    <section class="mx-auto max-w-3xl">
      <button
        type="button"
        class="mb-6 text-sm font-semibold text-teal-700"
        onclick={() => setView('courses')}>← 返回课程列表</button
      >
      <div class="rounded-3xl bg-white p-5 shadow-sm sm:p-8">
        <div class="mb-7 border-b border-slate-100 pb-5">
          <p class="text-xs font-bold tracking-widest text-teal-700">
            {selectedCourse.code} · {selectedCourse.mode === 'online' ? '线上培训' : '线下培训'}
          </p>
          <h1 class="mt-2 text-2xl font-semibold text-ink">
            {editingId ? '修改培训申请' : '申请培训'}：{selectedCourse.title}
          </h1>
        </div>
        <Stepper current={step} />
        {#if step === 1}
          <div class="space-y-5">
            <div>
              <h2 class="text-lg font-semibold text-ink">个人信息</h2>
              <p class="mt-1 text-sm text-slate-500">请填写用于培训通知与必要联系的信息。</p>
            </div>
            {#if editingId && !arrangementEditable}<div
                class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
              >
                课程将在 24 小时内开始，培训安排已锁定；你仍可更新联系电话、地址和紧急联系人。
              </div>{/if}
            <div class="grid gap-4 sm:grid-cols-2">
              {#each [['fullName', '姓名', '例如：张晓明'], ['employeeId', '员工编号', '例如：HSBC-10283'], ['department', '所属部门', '例如：零售银行部'], ['email', '公司邮箱', 'name@company.com'], ['phone', '联系电话', '11 位手机号码'], ['address', '联系地址', '城市、区域及详细地址']] as [key, label, placeholder] (key)}<label
                  class="block text-sm font-semibold text-slate-700"
                  ><span>{label} <span class="text-rose-600">*</span></span><input
                    class="mt-2 w-full rounded-xl border px-3 py-2.5 font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    class:border-rose-400={errors[key]}
                    class:border-slate-300={!errors[key]}
                    {placeholder}
                    disabled={Boolean(
                      editingId && !arrangementEditable && !['phone', 'address'].includes(key)
                    )}
                    value={draft.applicant[key as keyof Applicant]}
                    oninput={(event) =>
                      (draft.applicant[key as keyof Applicant] = event.currentTarget.value)}
                  />{#if errors[key]}<span class="mt-1 block text-xs font-normal text-rose-600"
                      >{errors[key]}</span
                    >{/if}</label
                >{/each}
              <label class="block text-sm font-semibold text-slate-700"
                >紧急联系人<input
                  class="mt-2 w-full rounded-xl border px-3 py-2.5 font-normal outline-none focus:border-teal-600"
                  class:border-rose-400={errors.emergencyContact}
                  class:border-slate-300={!errors.emergencyContact}
                  bind:value={draft.applicant.emergencyContact}
                />{#if errors.emergencyContact}<span
                    class="mt-1 block text-xs font-normal text-rose-600"
                    >{errors.emergencyContact}</span
                  >{/if}</label
              ><label class="block text-sm font-semibold text-slate-700"
                >紧急联系电话<input
                  class="mt-2 w-full rounded-xl border px-3 py-2.5 font-normal outline-none focus:border-teal-600"
                  class:border-rose-400={errors.emergencyPhone}
                  class:border-slate-300={!errors.emergencyPhone}
                  bind:value={draft.applicant.emergencyPhone}
                />{#if errors.emergencyPhone}<span
                    class="mt-1 block text-xs font-normal text-rose-600"
                    >{errors.emergencyPhone}</span
                  >{/if}</label
              >
              <label class="block text-sm font-semibold text-slate-700"
                >职位<input
                  class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-teal-600 disabled:bg-slate-100"
                  disabled={Boolean(editingId && !arrangementEditable)}
                  bind:value={draft.applicant.jobTitle}
                /></label
              ><label class="block text-sm font-semibold text-slate-700"
                >工作地点<input
                  class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-teal-600 disabled:bg-slate-100"
                  disabled={Boolean(editingId && !arrangementEditable)}
                  bind:value={draft.applicant.workLocation}
                /></label
              ><label class="block text-sm font-semibold text-slate-700"
                >直属经理<input
                  class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-teal-600 disabled:bg-slate-100"
                  disabled={Boolean(editingId && !arrangementEditable)}
                  bind:value={draft.applicant.manager}
                /></label
              ><label class="block text-sm font-semibold text-slate-700 sm:col-span-2"
                >无障碍或特殊协助需求<textarea
                  rows="2"
                  class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-teal-600 disabled:bg-slate-100"
                  disabled={Boolean(editingId && !arrangementEditable)}
                  bind:value={draft.applicant.accessibilityNeeds}></textarea></label
              ><label class="block text-sm font-semibold text-slate-700 sm:col-span-2"
                >其他备注<textarea
                  rows="2"
                  class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-teal-600 disabled:bg-slate-100"
                  disabled={Boolean(editingId && !arrangementEditable)}
                  bind:value={draft.applicant.notes}></textarea></label
              >
            </div>
          </div>
        {:else if step === 2}
          <div class="space-y-7">
            <div>
              <h2 class="text-lg font-semibold text-ink">培训安排</h2>
              <p class="mt-1 text-sm text-slate-500">
                选择适合你的时间{selectedCourse.mode === 'offline' ? '与培训地点' : ''}。
              </p>
            </div>
            <div>
              <label class="text-sm font-semibold text-slate-700" for="session"
                >培训场次 <span class="text-rose-600">*</span></label
              ><select
                id="session"
                class="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-teal-600"
                value={draft.sessionId}
                onchange={(event) => selectSession(event.currentTarget.value)}
                >{#each selectedCourse.sessions as session (session.id)}<option value={session.id}
                    >{formatDate(session.startAt)} — {formatDate(session.endAt)}</option
                  >{/each}</select
              >
            </div>
            {#if selectedCourse.mode === 'online'}<div
                class="rounded-xl border border-blue-100 bg-sky p-4 text-sm text-blue-900"
              >
                <strong>线上学习安排</strong>
                <p class="mt-1">{selectedSession?.meetingUrl}</p>
              </div>{:else if selectedSession?.locations}<div>
                <div class="mb-3 flex items-baseline justify-between">
                  <p class="text-sm font-semibold text-slate-700">
                    培训地点 <span class="text-rose-600">*</span>
                  </p>
                  {#if errors.locationId}<span class="text-xs text-rose-600"
                      >{errors.locationId}</span
                    >{/if}
                </div>
                <LocationSelector
                  locations={selectedSession.locations}
                  selectedId={draft.locationId}
                  onSelect={(id) => (draft.locationId = id)}
                />
              </div>{/if}
            {#if selectedCourse.extraFields?.length}<div class="border-t border-slate-100 pt-6">
                <h3 class="mb-4 text-base font-semibold text-ink">本活动补充信息</h3>
                <div class="space-y-5">
                  <DynamicFields
                    fields={selectedCourse.extraFields}
                    answers={draft.extraAnswers}
                    {errors}
                  />
                </div>
              </div>{/if}
          </div>
        {:else}
          <div class="space-y-6">
            <div>
              <h2 class="text-lg font-semibold text-ink">确认你的申请</h2>
              <p class="mt-1 text-sm text-slate-500">
                请确认以下信息。需要调整时可直接返回对应步骤。
              </p>
            </div>
            {#if selectedSession}<ApplicationPreview
                course={selectedCourse}
                session={selectedSession}
                location={selectedLocation}
                {draft}
                onEdit={(targetStep) => (step = targetStep)}
              />{/if}<label class="flex gap-3 text-sm leading-6 text-slate-600"
              ><input
                type="checkbox"
                class="mt-1 h-4 w-4 accent-teal-700"
                bind:checked={acknowledgement}
              />我确认所填信息准确，并了解培训安排在开始前 24 小时内将被锁定。</label
            >
          </div>
        {/if}
        <div class="mt-8 flex justify-between border-t border-slate-100 pt-5">
          {#if step > 1}<button
              type="button"
              class="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              onclick={() => (step -= 1)}>上一步</button
            >{:else}<span></span>{/if}{#if step === 1 && editingId && !arrangementEditable}<button
              type="button"
              class="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
              onclick={submitApplication}>保存个人信息</button
            >{:else if step < 3}<button
              type="button"
              class="rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#133864]"
              onclick={goNext}>下一步</button
            >{:else}<button
              type="button"
              class="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
              onclick={submitApplication}>确认并提交</button
            >{/if}
        </div>
      </div>
    </section>
  {:else if view === 'applications'}
    <section class="mb-7">
      <h1 class="text-3xl font-semibold text-ink">我的申请</h1>
      <p class="mt-2 text-slate-500">在课程开始前 24 小时，可修改培训时间、地点和补充信息。</p>
    </section>
    {#if applications.length === 0}<div
        class="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"
      >
        <p class="text-lg font-semibold text-ink">你还没有培训申请</p>
        <p class="mt-2 text-sm text-slate-500">从课程列表中选择一门感兴趣的课程开始吧。</p>
        <button
          type="button"
          class="mt-5 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white"
          onclick={() => setView('courses')}>浏览课程</button
        >
      </div>{:else}<div class="space-y-4">
        {#each applications as application (application.id)}{@const course = courses.find(
            (item) => item.id === application.courseId
          )!}{@const session = course.sessions.find(
            (item) => item.id === application.sessionId
          )!}{@const editable =
            application.status === 'confirmed' &&
            canEditTrainingArrangement(session.startAt)}{@const personalEditable =
            application.status === 'confirmed' && canEditPersonalInformation(session.startAt)}
          <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex flex-col justify-between gap-4 sm:flex-row">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span
                    class="rounded-full px-2.5 py-1 text-xs font-bold"
                    class:bg-mint={application.status === 'confirmed'}
                    class:text-teal-800={application.status === 'confirmed'}
                    class:bg-slate-100={application.status === 'cancelled'}
                    class:text-slate-600={application.status === 'cancelled'}
                    >{application.status === 'confirmed' ? '已确认' : '已取消'}</span
                  ><span class="text-xs font-semibold text-slate-500"
                    >{course.code} · {course.mode === 'online' ? '线上' : '线下'}</span
                  >
                </div>
                <h2 class="mt-3 text-lg font-semibold text-ink">{course.title}</h2>
                <p class="mt-2 text-sm text-slate-600">
                  {formatDate(session.startAt)} · {application.locationId
                    ? session.locations?.find((item) => item.id === application.locationId)?.name
                    : '线上学习'}
                </p>
                {#if application.status === 'confirmed'}<p
                    class="mt-3 text-xs"
                    class:text-teal-700={editable}
                    class:text-amber-700={!editable}
                  >
                    {editable
                      ? `培训安排可修改至 ${formatDate(new Date(new Date(session.startAt).getTime() - 86400000).toISOString())}`
                      : personalEditable
                        ? '培训安排已锁定；仍可修改联系方式或取消报名。'
                        : '课程已开始，申请信息已锁定。'}
                  </p>{/if}
              </div>
              <div class="flex shrink-0 items-start gap-2">
                {#if personalEditable}<button
                    type="button"
                    class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    onclick={() => editApplication(application)}>修改</button
                  ><button
                    type="button"
                    class="rounded-xl px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                    onclick={() => cancelApplication(application)}>取消</button
                  >{/if}
              </div>
            </div>
          </article>{/each}
      </div>{/if}
  {:else if view === 'reports'}
    <section class="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <h1 class="text-3xl font-semibold text-ink">申请情况统计</h1>
        <p class="mt-2 text-slate-500">基于当前 mock 申请数据的实时汇总。</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <select
          class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          bind:value={reportCourseId}
          ><option value="all">全部课程</option>{#each courses as course (course.id)}<option
              value={course.id}>{course.title}</option
            >{/each}</select
        ><select
          class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          bind:value={reportMode}
          ><option value="all">全部方式</option><option value="online">线上</option><option
            value="offline">线下</option
          ></select
        ><select
          class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          bind:value={reportStatus}
          ><option value="all">全部状态</option><option value="confirmed">已确认</option><option
            value="cancelled">已取消</option
          ></select
        ><input
          class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          type="date"
          aria-label="申请起始日期"
          bind:value={reportFrom}
        /><input
          class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          type="date"
          aria-label="申请结束日期"
          bind:value={reportTo}
        />
      </div>
    </section>
    <div class="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-2xl bg-white p-5 shadow-sm">
        <p class="text-sm text-slate-500">筛选后申请数</p>
        <p class="mt-2 text-3xl font-semibold text-ink">{reportApplications.length}</p>
      </div>
      <div class="rounded-2xl bg-white p-5 shadow-sm">
        <p class="text-sm text-slate-500">已确认</p>
        <p class="mt-2 text-3xl font-semibold text-teal-700">
          {reportApplications.filter((item) => item.status === 'confirmed').length}
        </p>
      </div>
      <div class="rounded-2xl bg-white p-5 shadow-sm">
        <p class="text-sm text-slate-500">线下申请</p>
        <p class="mt-2 text-3xl font-semibold text-ink">
          {reportApplications.filter(
            (item) => courses.find((course) => course.id === item.courseId)?.mode === 'offline'
          ).length}
        </p>
      </div>
      <div class="rounded-2xl bg-white p-5 shadow-sm">
        <p class="text-sm text-slate-500">课程覆盖</p>
        <p class="mt-2 text-3xl font-semibold text-ink">
          {courses.filter((course) =>
            reportApplications.some((item) => item.courseId === course.id)
          ).length}<span class="text-base font-normal text-slate-500"> / {courses.length}</span>
        </p>
      </div>
    </div>
    <div class="grid gap-6 lg:grid-cols-2">
      <section class="rounded-2xl bg-white p-5 shadow-sm">
        <h2 class="text-lg font-semibold text-ink">各课程确认报名人数</h2>
        <ReportChart {courses} applications={reportApplications} variant="course" />
      </section>
      <section class="rounded-2xl bg-white p-5 shadow-sm">
        <h2 class="text-lg font-semibold text-ink">线上 / 线下报名比例</h2>
        <ReportChart {courses} applications={reportApplications} variant="delivery" />
      </section>
      <section class="rounded-2xl bg-white p-5 shadow-sm">
        <h2 class="text-lg font-semibold text-ink">报名趋势</h2>
        <ReportChart {courses} applications={reportApplications} variant="trend" />
      </section>
      <section class="rounded-2xl bg-white p-5 shadow-sm">
        <h2 class="text-lg font-semibold text-ink">线下地点容量使用情况</h2>
        <ReportChart {courses} applications={reportApplications} variant="capacity" />
      </section>
    </div>
    <section class="mt-6 overflow-hidden rounded-2xl bg-white shadow-sm">
      <div class="border-b border-slate-100 px-5 py-4">
        <h2 class="text-lg font-semibold text-ink">学员申请明细</h2>
      </div>
      {#if reportApplications.length}<div class="overflow-x-auto">
          <table class="min-w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase"
              ><tr
                ><th class="px-5 py-3">学员</th><th class="px-5 py-3">部门</th><th class="px-5 py-3"
                  >课程 / 场次</th
                ><th class="px-5 py-3">地点</th><th class="px-5 py-3">状态</th><th class="px-5 py-3"
                  >申请时间</th
                ></tr
              ></thead
            ><tbody class="divide-y divide-slate-100"
              >{#each reportApplications as application (application.id)}{@const course =
                  courses.find((item) => item.id === application.courseId)!}{@const session =
                  course.sessions.find((item) => item.id === application.sessionId)!}<tr
                  class="text-slate-700"
                  ><td class="px-5 py-4 font-medium">{application.applicant.fullName}</td><td
                    class="px-5 py-4">{application.applicant.department}</td
                  ><td class="px-5 py-4"
                    ><p>{course.title}</p>
                    <p class="mt-1 text-xs text-slate-500">
                      {formatDate(session.startAt)}
                    </p></td
                  ><td class="px-5 py-4"
                    >{application.locationId
                      ? session.locations?.find(
                          (location) => location.id === application.locationId
                        )?.name
                      : '线上学习'}</td
                  ><td class="px-5 py-4"
                    ><span
                      class="rounded-full px-2.5 py-1 text-xs font-semibold"
                      class:bg-mint={application.status === 'confirmed'}
                      class:text-teal-800={application.status === 'confirmed'}
                      class:bg-slate-100={application.status === 'cancelled'}
                      >{application.status === 'confirmed' ? '已确认' : '已取消'}</span
                    ></td
                  ><td class="px-5 py-4 text-slate-500">{formatDate(application.submittedAt)}</td
                  ></tr
                >{/each}</tbody
            >
          </table>
        </div>{:else}<p class="p-8 text-center text-sm text-slate-500">
          当前筛选条件下没有申请记录。
        </p>{/if}
    </section>
  {/if}
</main>
