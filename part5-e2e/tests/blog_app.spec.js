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

  describe('Login', () => {
    test('5.28a: succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'daniyal', 'mysecretpassword')

      await expect(
        page.getByText('Muhammad Daniyal Haseeb logged in')
      ).toBeVisible()
    })

    test('5.28b: fails with wrong credentials', async ({ page }) => {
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

    test('5.28c: a new blog can be created', async ({ page }) => {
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

    test('5.28d: a blog can be liked', async ({ page }) => {
      await createBlog(
        page,
        'Playwright E2E Testing',
        'Muhammad Daniyal Haseeb',
        'https://playwright.dev'
      )

      await page
        .getByRole('link', {
          name: 'Playwright E2E Testing Muhammad Daniyal Haseeb',
        })
        .click()

      await expect(page.getByText('likes 0')).toBeVisible()

      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('likes 1')).toBeVisible()
    })

    test('5.28e: the user who created a blog can delete it', async ({ page }) => {
      await createBlog(
        page,
        'Blog To Be Deleted',
        'Muhammad Daniyal Haseeb',
        'https://playwright.dev'
      )

      await page
        .getByRole('link', {
          name: 'Blog To Be Deleted Muhammad Daniyal Haseeb',
        })
        .click()

      page.on('dialog', async (dialog) => {
        await dialog.accept()
      })

      await page.getByRole('button', { name: 'remove' }).click()

      await expect(
        page.locator('.blog').filter({ hasText: 'Blog To Be Deleted' })
      ).toHaveCount(0)
    })
  })
})