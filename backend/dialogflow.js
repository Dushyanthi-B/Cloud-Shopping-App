const dialogflow = require('@google-cloud/dialogflow');
const path = require('path');

const sessionClient = new dialogflow.SessionsClient({
  keyFilename: path.join(process.cwd(), 'serviceAccountKey.json'),
});

const projectId = process.env.DIALOGFLOW_PROJECT_ID || 'shopping-app-e57a1';

const detectIntent = async (message, sessionId = 'user-session') => {
  try {
    const sessionPath = sessionClient.projectAgentSessionPath(
      projectId,
      sessionId
    );

    const request = {
      session: sessionPath,
      queryInput: {
        text: {
          text: message,
          languageCode: process.env.DIALOGFLOW_LANGUAGE_CODE || 'en',
        },
      },
    };

    const [response] = await sessionClient.detectIntent(request);
    return response.queryResult.fulfillmentText || 'Sorry, I did not understand that.';
  } catch (error) {
    console.error('Dialogflow detectIntent error:', error);
    throw error;
  }
};

module.exports = { detectIntent };
