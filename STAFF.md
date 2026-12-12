# NumSphere staff access

1. Enable Netlify Identity for the NumSphere production project. Choose **Invite only** under Registration preferences. Keep email/password enabled. Use the production site URL for invitation and recovery emails. Retain the default links with invite_token and recovery_token fragments.
2. Invite the site administrator using the Netlify Identity user list. Accept the invitation and set a private password. Assign that confirmed account the exact role **admin** in Netlify. Only the site owner should grant this role. Never put a password or email token in the repository.
3. Open **Admin / Lecturer** and sign in. Register each lecturer by email, display name and class. A new account gets a password setup email. Existing accounts can use **Forgot password?**. Students select the lecturer by name and the class if needed. This routes submissions without verifying enrolment.
4. For older NUMSPHERE_LECTURERS records, choose the existing class instead of creating a duplicate. Verify the lecturer before assigning it. This preserves its ID and grants access to historical work. The former lecturer key grants no access.
5. Remove access per class to stop submissions and retain historical work. For institution-wide removal, revoke every class and remove the identity from Netlify. Sessions expire after one hour. Use **Sign out** on shared devices.

Submission files and class assignments remain in the private NumSphere Netlify Blobs store. Identity manages credentials. No Google Sheet is used. Test invitation, account recovery, student upload and staff download with a non-sensitive record before use with students.
