const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog } = require('./helper')

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3003/api/testing/reset')
    await request.post('http://localhost:3003/api/users', {
      data: {
        name: 'Muhammad Daniyal Haseeb',
        username: 'daniyal',
        password: 'mysecretpassword',
      },
    })

    await page.goto('http://localhost:5173')
  })

  test('5.17: Login form is shown', async ({ page }) => {
    const locator = page.getByText('Log in to application')
    await expect(locator).toBeVisible()
  })

  describe('Login', () => {
    test('5.18a: succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'daniyal', 'mysecretpassword')

      await expect(
        page.getByText('Muhammad Daniyal Haseeb logged in')
      ).toBeVisible()
    })

    test('5.18b: fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'daniyal', 'wrongpassword')

      const errorDiv = page.getByText('wrong username or password')
      await expect(errorDiv).toBeVisible()
      await expect(errorDiv).toHaveCSS('color', 'rgb(255, 0, 0)')

      await expect(
        page.getByText('Muhammad Daniyal Haseeb logged in')
      ).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'daniyal', 'mysecretpassword')
    })

    test('5.19: a new blog can be created', async ({ page }) => {
      await createBlog(
        page,
        'Playwright E2E Testing',
        'Muhammad Daniyal Haseeb',
        'https://playwright.dev'
      )

      const blogElement = page
        .locator('.blog')
        .getByText('Playwright E2E Testing Muhammad Daniyal Haseeb')
      await expect(blogElement).toBeVisible()
    })

    test('5.20: a blog can be liked', async ({ page }) => {
      await createBlog(
        page,
        'Playwright E2E Testing',
        'Muhammad Daniyal Haseeb',
        'https://playwright.dev'
      )

      const blogBox = page
        .locator('.blog')
        .filter({ hasText: 'Playwright E2E Testing' })

      await blogBox.getByRole('button', { name: 'view' }).click()
      await expect(blogBox).toContainText('likes 0')

      await blogBox.getByRole('button', { name: 'like' }).click()
      await expect(blogBox).toContainText('likes 1')
    })

    test('5.21: the user who created a blog can delete it', async ({ page }) => {
      await createBlog(
        page,
        'Blog To Be Deleted',
        'Muhammad Daniyal Haseeb',
        'https://playwright.dev'
      )

      const blogBox = page
        .locator('.blog')
        .filter({ hasText: 'Blog To Be Deleted' })

      await blogBox.getByRole('button', { name: 'view' }).click()

      page.on('dialog', async (dialog) => {
        await dialog.accept()
      })

      await blogBox.getByRole('button', { name: 'remove' }).click()

      await expect(
        page.locator('.blog').filter({ hasText: 'Blog To Be Deleted' })
      ).toHaveCount(0)
    })

    test('5.22: only the creator sees the delete button', async ({
      page,
      request,
    }) => {
      await createBlog(
        page,
        'Creator Only Blog',
        'Muhammad Daniyal Haseeb',
        'https://playwright.dev'
      )

      await page.getByRole('button', { name: 'logout' }).click()

      await request.post('http://localhost:3003/api/users', {
        data: {
          name: 'Second User',
          username: 'seconduser',
          password: 'password123',
        },
      })

      await loginWith(page, 'seconduser', 'password123')

      const blogBox = page
        .locator('.blog')
        .filter({ hasText: 'Creator Only Blog' })

      await blogBox.getByRole('button', { name: 'view' }).click()

      await expect(
        blogBox.getByRole('button', { name: 'remove' })
      ).not.toBeVisible()
    })

    test('5.23: blogs are ordered by likes with the most liked blog first', async ({
      page,
    }) => {
      await createBlog(
        page,
        'First Blog',
        'Muhammad Daniyal Haseeb',
        'https://example.com/1'
      )
      await createBlog(
        page,
        'Second Blog',
        'Muhammad Daniyal Haseeb',
        'https://example.com/2'
      )
      await createBlog(
        page,
        'Third Blog',
        'Muhammad Daniyal Haseeb',
        'https://example.com/3'
      )

      const secondBlog = page
        .locator('.blog')
        .filter({ hasText: 'Second Blog' })
      await secondBlog.getByRole('button', { name: 'view' }).click()
      await secondBlog.getByRole('button', { name: 'like' }).click()
      await expect(secondBlog).toContainText('likes 1')

      const thirdBlog = page
        .locator('.blog')
        .filter({ hasText: 'Third Blog' })
      await thirdBlog.getByRole('button', { name: 'view' }).click()
      await thirdBlog.getByRole('button', { name: 'like' }).click()
      await expect(thirdBlog).toContainText('likes 1')
      await thirdBlog.getByRole('button', { name: 'like' }).click()
      await expect(thirdBlog).toContainText('likes 2')

      const allBlogs = page.locator('.blog')
      await expect(allBlogs.nth(0)).toContainText('Third Blog')
      await expect(allBlogs.nth(1)).toContainText('Second Blog')
      await expect(allBlogs.nth(2)).toContainText('First Blog')
    })
  })
})