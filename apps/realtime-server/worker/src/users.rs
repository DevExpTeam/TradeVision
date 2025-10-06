use std::collections::{HashMap, HashSet};

use tokio::sync::mpsc::UnboundedSender;
use warp::filters::ws::Message;

use crate::types::Subscription;

pub struct Users {
    user_to_subscriptions: HashMap<usize, HashSet<Subscription>>,
    sub_to_senders: HashMap<Subscription, Vec<UnboundedSender<Message>>>,
    uid_to_num_connections: HashMap<String, u8>,
}

impl Default for Users {
    fn default() -> Self {
        Users {
            user_to_subscriptions: HashMap::new(),
            sub_to_senders: HashMap::new(),
            uid_to_num_connections: HashMap::new(),
        }
    }
}

impl Users {
    pub fn add_user(&mut self, id: usize) {
        self.user_to_subscriptions.insert(id, HashSet::new());
    }

    pub fn get_users_by_subscription(
        &self,
        subscription: &Subscription,
    ) -> Option<Vec<UnboundedSender<Message>>> {
        self.sub_to_senders.get(subscription).map(|s| s.clone())
    }

    pub fn delete_user(&mut self, id: usize, tx: &UnboundedSender<Message>, uid: &String) {
        let user_subscriptions = self.user_to_subscriptions.remove(&id).unwrap();

        self.sub_to_senders.retain(|sub, txes| {
            if user_subscriptions.contains(sub) {
                txes.retain(|val| !val.same_channel(tx));
            }
            !txes.is_empty()
        });

        self.remove_uid_connection(uid);
    }

    pub fn add_subscription(
        &mut self,
        id: usize,
        tx: UnboundedSender<Message>,
        subscription: Subscription,
    ) {
        if self
            .user_to_subscriptions
            .get(&id)
            .map(|subs| subs.contains(&subscription))
            .unwrap_or(false)
        {
            return;
        }

        self.user_to_subscriptions.entry(id).and_modify(|u| {
            u.insert(subscription.clone());
        });

        self.sub_to_senders
            .entry(subscription)
            .and_modify(|subs| subs.push(tx.clone()))
            .or_insert(vec![tx]);
    }

    pub fn remove_subscription(
        &mut self,
        id: usize,
        tx: &UnboundedSender<Message>,
        subscription: &Subscription,
    ) {
        if let Some(subs) = self.user_to_subscriptions.get(&id) {
            if !subs.contains(subscription) {
                return;
            }
        }
        self.user_to_subscriptions.entry(id).and_modify(|subs| {
            subs.retain(|s| s != subscription);
        });

        self.sub_to_senders.retain(|sub, txes| {
            if sub == subscription {
                txes.retain(|val| !val.same_channel(tx));
            }
            !txes.is_empty()
        })
    }

    pub fn subscription_exists(&self, subscription: &Subscription) -> bool {
        self.sub_to_senders.contains_key(subscription)
    }

    pub fn get_num_subscriptions(&self, id: usize) -> usize {
        self.user_to_subscriptions
            .get(&id)
            .map(|subs| subs.len())
            .unwrap_or(0)
    }

    pub fn num_connections_under_uid(&self, uid: &String) -> usize {
        self.uid_to_num_connections
            .get(uid)
            .map(|val| *val as usize)
            .unwrap_or(0)
    }

    pub fn add_uid_connection(&mut self, uid: String) {
        self.uid_to_num_connections
            .entry(uid)
            .and_modify(|val| {
                *val += 1;
            })
            .or_insert(1);
    }

    pub fn remove_uid_connection(&mut self, uid: &String) {
        if let Some(val) = self.uid_to_num_connections.get_mut(uid) {
            *val -= 1;
            if *val == 0 {
                self.uid_to_num_connections.remove(uid);
            }
        }
    }

    #[cfg(test)]
    pub fn get_all_user_ids(&self) -> Vec<usize> {
        self.user_to_subscriptions.keys().cloned().collect()
    }
}
