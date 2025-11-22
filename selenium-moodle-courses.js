require('dotenv').config();

const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

async function testMoodleCoursesPageWithCookie() {
  const options = new chrome.Options();
  options.addArguments(
    '--headless=new',
    '--no-sandbox',
    '--disable-dev-shm-usage'
  );

  const driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(options)
    .build();

  const BASE_URL = 'https://moodle.wsiz.edu.pl';
  const SESSION = process.env.MOODLE_SESSION;

  const TARGET_COURSE_FULL =
    'IN.INP.021 A P1 2025 Z Testowanie i jakość oprogramowania';
  const TARGET_KEYWORD = 'Testowanie i jakość oprogramowania';

  if (!SESSION) {
    console.error(' Missing MOODLE_SESSION in .env file.');
    await driver.quit();
    return;
  }

  try {
    console.log('\n=== STEP 1: Opening login page (to set domain context) ===');
    await driver.get(`${BASE_URL}/login/index.php`);

    console.log('Injecting MoodleSession cookie...');
    await driver.manage().addCookie({
      name: 'MoodleSession',
      value: SESSION,
      path: '/',
    });

    console.log('\n=== STEP 2: Navigating to "My Courses" page ===');
    const MY_COURSES_URL = `${BASE_URL}/my/courses.php`;
    await driver.get(MY_COURSES_URL);

    await driver.wait(
      until.elementLocated(By.css('#myCoursesList')),
      10000
    );

    const title = await driver.getTitle();
    const currentUrl = await driver.getCurrentUrl();

    console.log('Page title:', title);
    console.log('Current URL:', currentUrl);

    if (
      currentUrl.includes('/login/') ||
      title.toLowerCase().includes('log in') ||
      title.toLowerCase().includes('zaloguj')
    ) {
      throw new Error('Session cookie was rejected – still on login page.');
    }

    console.log('\n=== STEP 3: Extracting courses from #myCoursesList using innerHTML ===');

    const myCoursesList = await driver.findElement(By.css('#myCoursesList'));
    const innerHtml = await myCoursesList.getAttribute('innerHTML');

    // Regex: grab text inside <span class="rui-course-menu-list-text">...</span>
    const regex = /rui-course-menu-list-text">\s*([^<]+?)\s*<\/span>/g;
    let match;
    let courseTitles = [];

    while ((match = regex.exec(innerHtml)) !== null) {
      const titleText = match[1].trim();
      if (titleText.length > 0) {
        courseTitles.push(titleText);
      }
    }

    // deduplicate
    courseTitles = [...new Set(courseTitles)];

    console.log(`Course titles extracted from HTML: ${courseTitles.length}`);

    if (courseTitles.length === 0) {
      throw new Error('No course titles could be extracted from innerHTML.');
    }

    console.log('\nAll course titles found (parsed from innerHTML):');
    courseTitles.forEach((c, i) => console.log(`  [${i}] ${c}`));

    // check if our target course is present
    const targetFound = courseTitles.some((t) => {
      const lower = t.toLowerCase();
      return (
        lower.includes(TARGET_KEYWORD.toLowerCase()) ||
        lower.includes(TARGET_COURSE_FULL.toLowerCase())
      );
    });

    if (!targetFound) {
      throw new Error(
        `Target course not found in extracted titles. Expected something containing: "${TARGET_KEYWORD}"`
      );
    }

    console.log(
      `\n✔ Target course detected in titles (keyword match: "${TARGET_KEYWORD}").`
    );

    console.log('\n=== STEP 4: Displaying example courses for evidence ===');

    const otherCourses = courseTitles.filter(
      (c) =>
        !c.toLowerCase().includes(TARGET_KEYWORD.toLowerCase()) &&
        !c.toLowerCase().includes(TARGET_COURSE_FULL.toLowerCase())
    );

    if (otherCourses.length >= 2) {
      const shuffled = otherCourses.sort(() => Math.random() - 0.5);
      console.log('\nExample additional courses:');
      console.log(' - ' + shuffled[0]);
      console.log(' - ' + shuffled[1]);
    } else if (otherCourses.length === 1) {
      console.log('\nOnly one additional course found:');
      console.log(' - ' + otherCourses[0]);
    } else {
      console.log('\nNo additional courses found besides the target one.');
    }

    console.log(
      '\n TEST PASSED – session accepted and course list successfully validated.\n'
    );
  } catch (err) {
    console.error('\n❌ TEST FAILED:', err.message);
  } finally {
    await driver.quit();
  }
}

testMoodleCoursesPageWithCookie();
