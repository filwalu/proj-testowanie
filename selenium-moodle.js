const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

async function testMoodleLoginPage() {
  const options = new chrome.Options();
  options.addArguments(
    '--headless=new',
    '--no-sandbox',
    '--disable-dev-shm-usage'
  );
  // jeśli trzeba: odkomentuj i dostosuj ścieżkę
  // options.setChromeBinaryPath('/usr/bin/chromium-browser');

  const driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(options)
    .build();

  try {
    const LOGIN_URL = 'https://moodle.wsiz.edu.pl/login/index.php';
    await driver.get(LOGIN_URL);

    await driver.wait(until.elementLocated(By.css('body')), 10000);

    const title = await driver.getTitle();
    console.log('Page title:', title);
    const lower = title.toLowerCase();

    if (!(lower.includes('wsiiz') || lower.includes('wsiz'))) {
    throw new Error('Page title does not contain WSIiZ/WSIZ phrase');
    }
    else{
        console.log('Page title contains WSIiZ/WSIZ phrase - OK');
    }
    
    console.log('Looking for Microsoft login button...');

    const idpButtons = await driver.findElements(
      By.css('a.login-identityprovider-btn')
    );

    const msButtonsByText = await driver.findElements(
      By.xpath("//a[contains(@class, 'login-identityprovider-btn') and contains(., 'Microsoft')]")
    );

    const foundCount = idpButtons.length || msButtonsByText.length;

    if (foundCount === 0) {
      throw new Error('Microsoft login button not found (login-identityprovider-btn)');
    }

    console.log(`Found ${foundCount} login button(s) (identity provider).`);

    console.log('Test passed, microsoft login button found.');
  } catch (err) {
    console.error('Test failed:', err.message);
  } finally {
    await driver.quit();
  }
}

testMoodleLoginPage();
