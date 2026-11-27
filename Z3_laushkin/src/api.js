const apiBaseUrl = 'https://wt1zadanie.iolab.sk/api';

async function request(student, method = 'GET', suffix = '', data) {
  const url = `${apiBaseUrl}/${encodeURIComponent(student)}${suffix}`;
  let response;

  try {
    response = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(data && { 'Content-Type': 'application/json' }),
      },
      body: data ? JSON.stringify(data) : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new Error('Spojenie so serverom zlyhalo. Skontrolujte pripojenie a skúste to znova.');
  }

  if (!response.ok) {
    const messages = {
      400: 'Server odmietol požiadavku. Skontrolujte zadané údaje.',
      403: 'Tento identifikátor nemá prístup k zoznamu. Overte svoje prihlasovacie meno.',
      404: 'Záznam sa nenašiel. Obnovte zoznam a skúste to znova.',
      422: 'Server neprijal zadané údaje. Skontrolujte hodnoty a skúste to znova.',
    };
    throw new Error(messages[response.status] || `Server nedokončil požiadavku (HTTP ${response.status}). Skúste to znova.`);
  }

  if (response.status === 204) return;
  try {
    return await response.json();
  } catch {
    throw new Error('Server vrátil nečitateľnú odpoveď. Skúste obnoviť zoznam.');
  }
}

export async function getTasks(student) {
  const result = await request(student);
  if (!Array.isArray(result?.todos)) throw new Error('Odpoveď servera neobsahuje zoznam úloh.');
  return result.todos;
}

export function getTask(student, id) {
  return request(student, 'GET', `/${id}`);
}

export function createTask(student, task) {
  return request(student, 'POST', '', task);
}

export function updateTask(student, id, task) {
  return request(student, 'PUT', `/${id}`, task);
}

export function deleteTask(student, id) {
  return request(student, 'DELETE', `/${id}`);
}

export function toggleTask(student, task) {
  const action = task.is_finished ? 'undone' : 'done';
  return request(student, 'PATCH', `/${task.id}/${action}`);
}

export function resetTasks(student) {
  return request(student, 'POST', '/reset');
}
